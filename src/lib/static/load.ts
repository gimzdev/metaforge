import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { liveSetNumber, pinnedSetNumber } from '@/config/game';
import { rosterFor } from '@/content/rosters';
import { singleton } from '@/lib/cache';
import { env } from '@/lib/env';
import { keepAlive } from '@/lib/keep-alive';
import { ensurePatchState } from '@/lib/patches';
import { shared } from '@/lib/shared-cache';
import { alternativeCatalog, synthesize } from './ddragon';
import { hasSet, newestSet, normalizeCdragon, trimCdragon, type RawCdragon } from './normalize';
import type { StaticData, StaticLite, StaticText } from './types';

// Game data for the current set from CommunityDragon, cached in memory, on disk and in Next's shared data cache
// (Vercel's on Vercel). What is saved is the part of CommunityDragon's file this set needs (under 1 MB of its 24 MB),
// as CommunityDragon wrote it; every server turns it into the site's own shape itself. So a deploy that changes how
// game data is read shows its changes with its first request, from the copy already saved, without asking
// CommunityDragon; a new serverless instance never downloads the whole file, and never wakes the database for it
// (every page's layout asks for this). Stale copies serve while CommunityDragon is down.
//
// The set shown is the live one (config/game.ts: the set ranked games are played on). On the day a set launches its
// games can arrive hours before any file has it: until then the site stays on the set it has, and asks again every
// half hour (one download for all servers).
//
// A set newer than CommunityDragon's file (the file stopped at patch 18.6, when TFT left the League client) is put
// together from Riot's Data Dragon and the roster Riot revealed (./ddragon.ts), in the shape of CommunityDragon's
// file, and saved and read like any other set. While Data Dragon does not have the set either, the roster alone
// stands in, and Data Dragon is asked again every half hour.
const FRESH_MS = 6 * 60 * 60 * 1000;
/** How often a set that no file had yet (or that only the roster knew) is asked for again. */
const GAP_RETRY_MS = 30 * 60 * 1000;
/**
 * Version of the saved copy ({ savedAt, raw }): its layout, and what ./ddragon.ts puts into a set it builds. The data
 * cache outlives a deploy, so a copy saved by an older version is read by the new one for up to six hours unless the
 * name changes: 1.0.14 built the catalog anew (items by Riot's list, emblem recipes, rows) and kept showing 1.0.13's
 * copy. 2 since 1.0.15. Raise it with every change to what a built set holds; the stats are kept under it too
 * (lib/stats/service.ts), so they are counted again on the new catalog.
 */
export const RAW_VERSION = 2;

interface Slot {
  data: StaticData | null;
  /** The set `data` was loaded for: the live set then. `data` is an older set's while CommunityDragon lacks that one. */
  set: number;
  loadedAt: number;
  inflight: Promise<StaticData> | null;
  lastError: string | null;
}

// The key is read by currentIndex() (lib/static/index.ts) in server components.
const slot = () => singleton<Slot>('static-data', () => ({ data: null, set: 0, loadedAt: 0, inflight: null, lastError: null }));

/** No file has the set yet: not CommunityDragon's, not Riot's Data Dragon, and the site has no roster of it. */
class NotYet extends Error {
  constructor(set: number) {
    super(`There is no Set ${set} data yet (CommunityDragon and Riot's Data Dragon do not have it)`);
  }
}

const rawName = (set: number) => `static-raw-v${RAW_VERSION}-set${set}`;
const rawFile = (set: number) => path.join(env.dataDir, 'cache', `${rawName(set)}.json`);

/** `raw` is null when no file had the set at `savedAt`. */
type Saved = { raw: RawCdragon | null; savedAt: number };
type SavedRaw = { raw: RawCdragon; savedAt: number };
const usable = (saved: Saved | null | undefined): saved is SavedRaw => Boolean(saved?.raw?.setData?.[0]?.champions?.length && Number.isFinite(saved.savedAt));
/** A copy made from the roster alone stands in until Data Dragon has the set: like "not there yet", it is asked for again soon. */
const provisional = (saved: Saved | null | undefined) => Boolean(saved && (!saved.raw || saved.raw.origin === 'roster'));
/** Where a copy's game data came from, for the status page. */
const sourceOf = (copy: SavedRaw, otherwise: StaticData['source']): StaticData['source'] => copy.raw.origin ?? otherwise;

function parseRaw(text: string): SavedRaw | null {
  try {
    const parsed = JSON.parse(text) as SavedRaw;
    return usable(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

async function writeDisk(set: number, saved: SavedRaw) {
  try {
    await fs.mkdir(path.dirname(rawFile(set)), { recursive: true });
    await fs.writeFile(rawFile(set), JSON.stringify(saved));
  } catch {
    /* read-only filesystem: the memory cache still works */
  }
}

/** CommunityDragon's TFT file (or STATIC_DATA_FILE). */
async function cdragonFile(): Promise<RawCdragon> {
  if (env.staticDataFile) return JSON.parse(await fs.readFile(env.staticDataFile, 'utf8')) as RawCdragon;
  const res = await fetch(env.staticDataUrl, { cache: 'no-store', signal: AbortSignal.timeout(90_000), headers: { 'user-agent': 'MetaForge/1.0' } });
  if (!res.ok) throw new Error(`CommunityDragon responded ${res.status}`);
  return (await res.json()) as RawCdragon;
}

/**
 * The items every set shares, as CommunityDragon's file had them when it stopped following the game (patch 18.6;
 * content/shared-items.json, written by tools/shared-items.mjs), in the shape of a set's slice of that file. A newer
 * set is built on them when the file itself cannot give them: it does not answer, or it has no sets any more.
 */
async function sharedItems(): Promise<RawCdragon> {
  const kept = (await import('@/content/shared-items.json')).default as { set: number; assets: string; items: NonNullable<RawCdragon['items']> };
  // Their pictures are read from CommunityDragon's lasting copy of that patch's game files, not from "latest".
  const picture = (icon: string | undefined) => (!icon || /^https?:/i.test(icon) ? icon : kept.assets + icon.trim().replace(/\\/g, '/').toLowerCase().replace(/^\/+/, '').replace(/\.(tex|dds)$/, '.png'));
  const items = kept.items.map((i) => ({ ...i, icon: picture(i.icon) }));
  return { items, setData: [{ number: kept.set, mutator: `TFTSet${kept.set}`, champions: [], traits: [], items: items.map((i) => i.apiName), augments: [] }] };
}

/**
 * This set's part of CommunityDragon's file (or of STATIC_DATA_FILE). For a set newer than that file: the catalog put
 * together from Riot's Data Dragon and the revealed roster (./ddragon.ts). Null when nothing has the set yet.
 */
async function download(set: number): Promise<RawCdragon | null> {
  let file: RawCdragon | null = null;
  let failure: unknown = null;
  try {
    file = await cdragonFile();
    if (!newestSet(file)) [file, failure] = [null, new Error('CommunityDragon data contains no sets')];
  } catch (error) {
    failure = error;
  }
  if (!file || !hasSet(file, set)) {
    // A set newer than the file's newest: Data Dragon and the roster, on the items sets share (the file's newest set
    // has them; without the file, the copy kept with the site). A set the file should have is never made this way.
    // When Data Dragon does not answer, this fails like CommunityDragon not answering: the copy in use stays.
    if (file ? set > newestSet(file) : Boolean(rosterFor(set))) {
      const made = await alternativeCatalog(set, file ? trimCdragon(file, set) : await sharedItems());
      if (made) return made;
    }
    if (!file) throw failure;
    // A set above the app's own (a set that went live since) is only taken when a file really has it; the app's own
    // set keeps the old rule (the newest set in the file stands in), but never an older set than the one asked for:
    // CommunityDragon's file ends at Set 18, and Set 18 must not come back under the name of the set that is played.
    if (set > pinnedSetNumber() || set > newestSet(file)) return null;
  }
  const raw = trimCdragon(file, set);
  if (!raw.setData?.[0]?.champions?.length || !raw.setData[0].traits?.length) throw new Error('CommunityDragon data had no champions');
  return raw;
}

// One download per FRESH_MS for all servers; the name keys the set and the layout of the copy. A download that fails
// is not answered with this server's older copy (`fallback: false`): that copy would be stored again as the entry and
// stand for the next six hours. load() keeps what the server has and the entry stays open for the next server.
const sharedRaw = shared(async (_name: string, set: number): Promise<Saved> => ({ savedAt: Date.now(), raw: await download(set) }), ['static-raw'], {
  tags: ['mf-static'],
  revalidate: FRESH_MS / 1000,
  fallback: false,
});

/** Set when reading the shared copy meant downloading it and that failed, so load() doesn't try CommunityDragon twice. */
let sharedError: unknown = null;

async function readShared(set: number): Promise<SavedRaw | null> {
  sharedError = null;
  try {
    let saved: Saved;
    if (env.staticDataFile) saved = { savedAt: Date.now(), raw: await download(set) };
    else {
      saved = await sharedRaw(rawName(set), set);
      // "Not there yet" (and a copy made from the roster alone) is asked again every half hour, under a name of its own
      // so all servers share that one download.
      if (saved && provisional(saved) && Date.now() - saved.savedAt > GAP_RETRY_MS) saved = await sharedRaw(`${rawName(set)}@${Math.floor(Date.now() / GAP_RETRY_MS)}`, set);
    }
    if (saved && !saved.raw) throw new NotYet(set);
    return usable(saved) ? saved : null;
  } catch (error) {
    sharedError = error;
    return null;
  }
}

/** The newest saved copy: this server's disk, or the shared copy when that is newer (a fresh serverless instance). */
async function readSaved(set: number): Promise<SavedRaw | null> {
  const disk = await fs.readFile(rawFile(set), 'utf8').then(parseRaw, () => null);
  if (disk && Date.now() - disk.savedAt < (provisional(disk) ? GAP_RETRY_MS : FRESH_MS)) return disk;
  const fromShared = await readShared(set);
  // A copy made from the roster alone never takes the place of one made from Data Dragon (see load).
  if (fromShared && disk && provisional(fromShared) && disk.raw.origin === 'ddragon') return disk;
  if (fromShared && (!disk || fromShared.savedAt > disk.savedAt)) {
    void writeDisk(set, fromShared);
    return fromShared;
  }
  return disk;
}

// The copy versions up to 1.0.3 saved was already in the site's shape. It is read only when no copy of the new kind
// exists and CommunityDragon does not answer (the first hours after the upgrade): the site stays up on it.
const OLD_NAME = (set: number) => `static-v5-set${set}`;
const sharedOld = shared(
  async (_name: string): Promise<{ savedAt: number; data: StaticData }> => {
    throw new Error('no older copy');
  },
  ['static-data'],
  { tags: ['mf-static'], revalidate: FRESH_MS / 1000 },
);
async function readOld(set: number): Promise<StaticData | null> {
  const ok = (d: StaticData | null | undefined): d is StaticData => Boolean(d?.champions?.length && d.set?.number);
  try {
    const disk = JSON.parse(await fs.readFile(path.join(env.dataDir, 'cache', `${OLD_NAME(set)}.json`), 'utf8')) as { data?: StaticData };
    if (ok(disk.data)) return { ...disk.data, source: 'cache' };
  } catch {
    /* no such file */
  }
  try {
    const saved = await sharedOld(OLD_NAME(set));
    if (ok(saved?.data)) return { ...saved.data, source: 'cache' };
  } catch {
    /* nothing cached under the old name */
  }
  return null;
}

/** The same game data, wherever each copy came from. */
function sameContent(a: StaticData, b: StaticData) {
  return JSON.stringify({ ...a, source: null }) === JSON.stringify({ ...b, source: null });
}

/** How long a server that holds the set before waits for the live set's game data before it answers with what it has. */
const SET_MOVE_WAIT_MS = 10_000;

/**
 * The current game data. A stale copy of the live set is returned at once while a fresh one loads in the background.
 * A server that has just learned the live set moved on waits for the new set's data, ten seconds at most (load() keeps
 * the older set as a stand-in when the new one cannot be read): a load left in the background of a server that sleeps
 * between two requests may never end, and the server would answer about the set before for hours.
 */
export async function getStaticData(): Promise<StaticData> {
  // Which set is live comes from the collected games (lib/patches.ts): known before the data is picked.
  await ensurePatchState();
  const s = slot();
  const set = liveSetNumber();
  if (s.data && s.set === set && Date.now() - s.loadedAt < FRESH_MS) return s.data;
  const refresh = (s.inflight ??= load(s, set).finally(() => {
    s.inflight = null;
  }));
  const have = s.data;
  if (!have) return refresh;
  // The answer does not wait for the load to end (or not to its end): the server is kept running until it does.
  keepAlive(refresh);
  if (s.set === set) return have;
  return Promise.race([
    refresh,
    new Promise<StaticData>((resolve) => {
      const timer = setTimeout(() => resolve(have), SET_MOVE_WAIT_MS);
      timer.unref?.(); // a script is not kept open by it
    }),
  ]);
}

/** The saved copy of a set (file, disk or shared), in the site's shape; null when there is none. */
async function fromSaved(set: number): Promise<StaticData | null> {
  try {
    const copy = env.staticDataFile ? await readShared(set) : await readSaved(set);
    return copy ? normalizeCdragon(copy.raw, set, sourceOf(copy, env.staticDataFile ? 'file' : 'cache')) : null;
  } catch {
    return null;
  }
}

/** The set from the roster kept with the site (content/rosters.ts) and its items, with nothing read from the network. */
async function fromRoster(set: number): Promise<StaticData | null> {
  try {
    const roster = rosterFor(set);
    const raw = roster ? synthesize(set, null, roster, await sharedItems()) : null;
    return raw ? normalizeCdragon(raw, set, 'roster') : null;
  } catch {
    return null;
  }
}

async function load(s: Slot, set: number): Promise<StaticData> {
  // Game data loaded for this set already in memory: this is a refresh. Otherwise a new server, or the live set has moved on.
  const have = s.data && s.set === set ? s.data : null;
  try {
    // A new server starts from the saved copy, even a stale one: that keeps CommunityDragon's whole file out of cold
    // starts (its old savedAt makes the next call look for a fresher one). A refresh asks the shared copy, which one
    // server at a time renews from CommunityDragon.
    let copy = have || env.staticDataFile ? await readShared(set) : await readSaved(set);
    if (!copy) {
      if (sharedError) throw sharedError;
      const raw = await download(set);
      if (!raw) throw new NotYet(set);
      copy = { savedAt: Date.now(), raw };
      void writeDisk(set, copy);
    }
    if (have && have.set.number === set && copy.savedAt <= s.loadedAt) {
      // Still the copy this server already reads: look again in about 10 minutes.
      s.loadedAt = Date.now() - FRESH_MS + 10 * 60_000;
      return have;
    }
    if (have && have.set.number === set && have.source === 'ddragon' && provisional(copy)) {
      // Data Dragon answered without the set it had before (its files moved, or its servers had a bad moment). A copy
      // made from the roster alone would take the pictures and the augments away: the copy in use stays, and Data
      // Dragon is asked again in half an hour.
      s.loadedAt = Date.now() - FRESH_MS + GAP_RETRY_MS;
      return have;
    }
    const source = sourceOf(copy, env.staticDataFile ? 'file' : Date.now() - copy.savedAt < 60_000 ? 'cdragon' : 'cache');
    const fresh = normalizeCdragon(copy.raw, set, source);
    if (!fresh.champions.length || !fresh.traits.length) throw new Error('CommunityDragon data had no champions');
    // Game data changes once a patch: an identical copy keeps the current object, so the stats dataset
    // and every cached result built on it stay valid instead of being rebuilt every six hours.
    const current = have && sameContent(have, fresh) ? Object.assign(have, { source: fresh.source }) : fresh;
    // A copy made from the roster alone is looked at again in half an hour: Data Dragon may have the set by then.
    const loadedAt = provisional(copy) ? Math.min(copy.savedAt, Date.now() - FRESH_MS + GAP_RETRY_MS) : copy.savedAt;
    Object.assign(s, { data: current, set, loadedAt, lastError: null });
    return current;
  } catch (error) {
    s.lastError = error instanceof Error ? error.message : String(error);
    const gap = error instanceof NotYet;
    let fallback: StaticData | null = have;
    if (!fallback && !gap) {
      const stale = await fs.readFile(rawFile(set), 'utf8').then(parseRaw, () => null);
      fallback = (stale ? normalizeCdragon(stale.raw, set, sourceOf(stale, 'cache')) : null) ?? (await readOld(set));
    }
    // The set went live before any file has it (or its data cannot be read): stay on the newest set there is a copy of.
    if (!fallback) fallback = s.data;
    for (let older = set - 1; !fallback && older >= pinnedSetNumber(); older--) fallback = (await fromSaved(older)) ?? (await readOld(older));
    // No copy of any kind (a new server whose downloads fail while nothing is saved): the set as the site itself has
    // it written down still names its champions, traits and items. Pictures and augments come with the next download.
    if (!fallback) fallback = await fromRoster(set);
    if (!fallback) throw new Error(`Game data unavailable: ${s.lastError}`);
    // Keep serving that copy and try again: in half an hour for a set no file has yet or when the server already
    // shows this set (a refresh that failed), in about 10 minutes when an older set or an old copy stands in.
    Object.assign(s, { data: fallback, set, loadedAt: Date.now() - FRESH_MS + (gap || have ? GAP_RETRY_MS : 10 * 60_000) });
    return fallback;
  }
}

/** Like getStaticData, but returns null instead of throwing (for the layout). */
export async function tryGetStaticData(): Promise<{ data: StaticData | null; error: string | null }> {
  try {
    return { data: await getStaticData(), error: null };
  } catch (error) {
    return { data: null, error: error instanceof Error ? error.message : String(error) };
  }
}

/** The set the site shows, for titles and API answers: the set of the game data in use (see configuredSetNumber). */
export async function shownSetNumber(): Promise<number> {
  const { data } = await tryGetStaticData();
  return data?.set.number ?? liveSetNumber();
}

/** The game data in use right now, without loading or waiting; null before the first load. */
export const loadedStaticData = (): StaticData | null => slot().data;

export function staticDataStatus() {
  const s = slot();
  return { loadedAt: s.loadedAt || null, lastError: s.lastError, source: s.data?.source ?? null };
}

/* ── What browsers get ──────────────────────────────────── */

const derived = new WeakMap<StaticData, { lite: StaticLite; text: StaticText; version: string }>();

function derive(data: StaticData) {
  const hit = derived.get(data);
  if (hit) return hit;
  const lite: StaticLite = {
    set: data.set,
    champions: data.champions.map(({ key, slug, name, cost, traits, row, icon, tile }) => ({ key, slug, name, cost, traits, row, icon, tile })),
    traits: data.traits.map(({ key, slug, name, icon, kind, effects, champions }) => ({
      key, slug, name, icon, kind, champions, effects: effects.map(({ minUnits, style }) => ({ minUnits, style })),
    })),
    items: data.items.map(({ desc: _desc, ...item }) => item),
    augments: data.augments.map(({ desc: _desc, ...augment }) => augment),
    itemAliases: data.itemAliases,
  };
  const text: StaticText = {
    abilities: Object.fromEntries(data.champions.map((c) => [c.key, { name: c.ability.name, desc: c.ability.desc }])),
    traits: Object.fromEntries(data.traits.map((t) => [t.key, { desc: t.desc, effects: t.effects.map((e) => e.desc) }])),
    items: Object.fromEntries(data.items.map((i) => [i.key, i.desc])),
    augments: Object.fromEntries(data.augments.map((a) => [a.key, a.desc])),
  };
  // One version for both files browsers keep for good (/api/static/<version> and /api/static/<version>/lite).
  const out = { lite, text, version: createHash('sha1').update(JSON.stringify(lite)).update(JSON.stringify(text)).digest('base64url').slice(0, 12) };
  derived.set(data, out);
  return out;
}

/** Everything but descriptions: what every page carries. */
export const liteStatic = (data: StaticData) => derive(data).lite;
/** Descriptions and the content hash that versions their URL (/api/static/<version>). */
export const staticText = (data: StaticData) => derive(data).text;
export const staticTextVersion = (data: StaticData) => derive(data).version;
