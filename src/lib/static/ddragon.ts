import { promises as fs } from 'node:fs';
import { getSetInfo, patchWindows } from '@/config/game';
import { rosterFor, type Roster } from '@/content/rosters';
import { env } from '@/lib/env';
import { itemCategory, type RawChampion, type RawCdragon, type RawItem, type RawTrait } from './normalize';

// The catalog of a set CommunityDragon's file does not have.
//
// CommunityDragon reads TFT's data out of the League client. TFT left that client for its own (Unreal) one with patch
// 18.6, and CommunityDragon's TFT file has stood still since: on November 23, 2026 it still held 18.6's numbers and no
// Set 19. From 19.1 (December 1, 2026) Riot publishes TFT's Data Dragon from the new game instead: one release per
// TFT patch, holding the live set only, ids like DA_19_Ahri, no sprite sheets (developer.riotgames.com/docs/tft).
//
// Data Dragon gives ids, names, costs, pictures and augment texts. It does not say which traits a champion has, where
// a trait's breakpoints are, or how an item is built. So a set's catalog is put together here from three places:
//   1. Data Dragon: ids, names, costs, pictures, augment texts, and which items the set has at all;
//   2. the roster Riot revealed (content/rosters.ts): each champion's traits, each trait's breakpoints, and how the
//      set's emblems are built;
//   3. the newest set CommunityDragon does have: the items every set shares, with their recipes and texts.
// The result has the shape of CommunityDragon's file, so normalizeCdragon reads it like any other set. Without Data
// Dragon (its files can come hours after a patch) the roster alone gives a catalog with the ids the game is expected
// to use; lookups by id forgive the difference (lib/static/index.ts). Its champions then show under their League
// portraits, which Data Dragon has for every League champion: not the set's own art, but the right face.

/* Data Dragon's shapes, as written by League's pipeline (up to 16.23) and by TFT's own (from 19.1). */
interface DdImage {
  full?: string;
  /** From 19.1, champions only: the square icon (`full` is the splash). */
  icon?: string;
  group?: string;
}
interface DdEntry {
  id?: string;
  name?: string;
  cost?: number;
  tier?: number;
  description?: string;
  image?: DdImage;
}
interface DdFile {
  version?: string;
  data?: Record<string, DdEntry>;
}
export interface DdBundle {
  /** The release the files were read from, as it stands in their address. */
  version: string;
  /** Data Dragon's address, without a trailing slash. */
  base: string;
  champions: DdFile;
  traits: DdFile;
  items: DdFile;
  augments: DdFile;
}

const FILES = { champions: 'tft-champion.json', traits: 'tft-trait.json', items: 'tft-item.json', augments: 'tft-augments.json' } as const;
type Kind = keyof typeof FILES;
/** A release counts as the set's when it lists at least this many of its champions. */
const MIN_CHAMPIONS = 20;
/** An item file of the new game counts as the list of what the set has from this many items on (19.1's has 171). */
const MIN_ITEMS = 100;
/** The kinds no page lists: a "special" entry is whatever the files do not tell apart. */
const UNLISTED: ReadonlySet<string> = new Set(['special', 'consumable']);

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const pascal = (name: string) =>
  name
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join('');

type Entry = DdEntry & { key: string; id: string };

/**
 * True for a file of the new game: it holds the live set only. Its ids are "DA_…" (a few "TFT_…" without a number);
 * the files of League's pipeline held several sets at once, each entry with its set's number in its path or its id.
 * Riot kept League's version numbers on the new files ("16.23.1" holds Set 19), so the version does not tell.
 */
const liveSetOnly = (all: Entry[]) => all.length > 0 && !all.some((e) => /(^|\/)TFTSet\d+(\/|$)/i.test(e.key) || /^TFT\d+_/i.test(e.id));

/** A file's entries for one set. */
function entries(file: DdFile | undefined, set: number, kind: Kind): Entry[] {
  const all: Entry[] = Object.entries(file?.data ?? {})
    .filter(([, e]) => e && typeof e === 'object')
    .map(([key, e]) => ({ ...e, key, id: (e.id ?? key.split('/').pop() ?? key).trim() }))
    .filter((e) => e.id);
  // From 19.1 a release holds the live set only and carries TFT's own patch number ("19.1.0").
  if (String(file?.version ?? '').startsWith(`${set}.`)) return all;
  // The item file of the new game is the list of what the set has: the items every set shares stand in it under ids
  // without a set number ("DA_ZekesHerald"), and one emblem under a placeholder ("TFT_Emblem_CHANGEME" is the Prodigy
  // Emblem). Boards name items by these ids, so all of them are read.
  if (kind === 'items' && liveSetOnly(all)) return all;
  // Before that, every set of the last years sits in one file: a set's entries are told by their path or their id.
  const inPath = (key: string) => new RegExp(`(^|/)TFTSet${set}(/|$)`, 'i').test(key);
  const inId = (id: string) => /^DA_/i.test(id) && new RegExp(`(_|[a-z])${set}(_|$)`, 'i').test(id);
  // The new game's augments carry no set number: all of them are the current set's.
  if (kind === 'augments') return all.filter((e) => /^DA_/i.test(e.id));
  return all.filter((e) => inPath(e.key) || inId(e.id));
}

/** A file of Data Dragon; null when Data Dragon answers that it has no such file. No answer, or a broken one, throws. */
async function getJson<T>(url: string): Promise<T | null> {
  const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'MetaForge/1.0' } });
  // A file that is not there is a 403 on Data Dragon's CDN (a 404 elsewhere).
  if (res.status === 403 || res.status === 404) return null;
  if (!res.ok) throw new Error(`Data Dragon responded ${res.status}`);
  return (await res.json()) as T;
}

/** The releases to look at for a set, newest first: its newest patches by TFT's own numbers, then League's newest. */
async function releases(set: number, base: string): Promise<string[]> {
  const soon = Date.now() + 24 * 60 * 60 * 1000;
  // The set's patches: those that started (the calendar's and the ones the collected games showed) and the one on
  // Riot's schedule for today. "19.2b" is patch 19.2.
  const labels = [
    ...getSetInfo(set).patches.filter((p) => Date.parse(p.start) <= soon).map((p) => p.label),
    ...patchWindows(set).map((p) => p.label),
  ];
  const minors = [...new Set(labels.map((l) => new RegExp(`^${set}\\.(\\d+)`).exec(l)?.[1]).filter((m): m is string => Boolean(m)).map(Number))].sort((x, y) => y - x);
  const own = minors.slice(0, 3).flatMap((minor) => [`${set}.${minor}.1`, `${set}.${minor}.0`]);
  // How Data Dragon was numbered up to 16.23, and where the new files may still be published.
  const league = ((await getJson<string[]>(`${base}/api/versions.json`)) ?? []).filter((v) => typeof v === 'string');
  // The realm file names the version of each kind of data: a version of this set's among them is the release to read.
  const realm = await getJson<{ n?: Record<string, unknown> }>(`${base}/realms/na.json`).catch(() => null);
  const named = [...league, ...Object.values(realm?.n ?? {}).filter((v): v is string => typeof v === 'string')].filter((v) => new RegExp(`^${set}\\.\\d+\\.\\d+$`).test(v));
  const newestFirst = (a: string, b: string) => b.localeCompare(a, undefined, { numeric: true });
  return [...new Set([...[...new Set(named)].sort(newestFirst).slice(0, 2), ...own, ...league.slice(0, 3)])];
}

/**
 * Data Dragon's files for a set; null when Data Dragon answers and no release has the set (yet). When Data Dragon does
 * not answer, this throws: the catalog in use stays, instead of one without Data Dragon taking its place.
 */
export async function fetchDdragon(set: number): Promise<DdBundle | null> {
  const base = env.ddragonUrl;
  if (env.ddragonFile) {
    const file = JSON.parse(await fs.readFile(env.ddragonFile, 'utf8')) as Record<string, DdFile>;
    const champions = file[FILES.champions] ?? {};
    if (entries(champions, set, 'champions').length < MIN_CHAMPIONS) return null;
    return { version: String(champions.version ?? '0'), base, champions, traits: file[FILES.traits] ?? {}, items: file[FILES.items] ?? {}, augments: file[FILES.augments] ?? {} };
  }
  for (const version of await releases(set, base)) {
    const at = (kind: Kind) => `${base}/cdn/${version}/data/en_US/${FILES[kind]}`;
    const champions = await getJson<DdFile>(at('champions'));
    if (!champions || entries(champions, set, 'champions').length < MIN_CHAMPIONS) continue;
    const [traits, items, augments] = await Promise.all([getJson<DdFile>(at('traits')), getJson<DdFile>(at('items')), getJson<DdFile>(at('augments'))]);
    return { version, base, champions, traits: traits ?? {}, items: items ?? {}, augments: augments ?? {} };
  }
  return null;
}

/** An augment's tier as its picture's name tells it: …_I, …_II, …_III. */
function tierOf(picture: string | undefined): number | undefined {
  const roman = /[-_](iii|ii|i)(?:\.[a-z]+)?$/i.exec(picture ?? '');
  return roman ? roman[1].length : undefined;
}

/** Data Dragon's texts are finished sentences. Line breaks become <br> (19.1 writes them as "\r\n"); stray counters go. */
function text(description: string | undefined): string {
  return (description ?? '')
    .replace(/\r\n|\r|\n/g, '<br>')
    .replace(/<br>\s*\d+(\s+\d+)*\s*(?=<br>)/gi, '')
    .trim();
}

/**
 * A set's catalog in the shape of CommunityDragon's file. `dd`: Data Dragon's files for the set, when a release has
 * it. `roster`: the set as Riot revealed it, when the site has it written down. `prev`: the newest set CommunityDragon
 * has, for the items sets share (and, in tests without a roster, for a set's own traits). Null when neither Data
 * Dragon nor a roster knows the set, or when they name too few champions with traits to be a set.
 */
export function synthesize(
  set: number,
  dd: DdBundle | null,
  roster: Roster | undefined,
  prev: RawCdragon | null,
  /** League's pictures by champion name (see leaguePortraits), for champions the release does not have. */
  portraits: Map<string, LeagueArt> | null = null,
): RawCdragon | null {
  if (!dd && !roster) return null;
  const image = (img: DdImage | undefined, which: 'full' | 'icon' = 'full') => {
    const file = (which === 'icon' ? img?.icon : '') || img?.full;
    // An empty `full` is allowed from 19.1 on: no picture.
    return dd && img?.group && file ? `${dd.base}/cdn/${dd.version}/img/${img.group}/${encodeURIComponent(file)}` : undefined;
  };
  const prevSet = prev?.setData?.[0];
  const prevNumber = prevSet?.number;
  const prevChampions = new Map<string, RawChampion>();
  for (const c of prevSet?.champions ?? []) {
    if (!c?.apiName) continue;
    prevChampions.set(c.apiName.toLowerCase(), c);
    if (c.name && !prevChampions.has(norm(c.name))) prevChampions.set(norm(c.name), c);
  }
  const prevTraits = new Map<string, RawTrait>();
  for (const t of prevSet?.traits ?? []) {
    if (!t?.apiName) continue;
    prevTraits.set(t.apiName.toLowerCase(), t);
    if (t.name) prevTraits.set(norm(t.name), t);
  }

  /* ── champions ──────────────────────────────────────────── */
  const rosterChampion = new Map((roster?.champions ?? []).map((c) => [norm(c.name), c]));
  const rosterChampionById = new Map((roster?.champions ?? []).filter((c) => c.id).map((c) => [c.id!.toLowerCase(), c]));
  const ddChampions = dd ? entries(dd.champions, set, 'champions').filter((e) => (e.name ?? '').trim()) : [];
  // The roster's entry for a Data Dragon champion: the same id when the roster knows the game's ids; else the same
  // name; a form of it ("Lux (Coven)"); or, for the one pair of names where one starts with the other and nothing else
  // does ("Nunu" and "Nunu & Willump"), that one.
  const exact = (name: string, id = '') =>
    rosterChampionById.get(id.toLowerCase()) ?? rosterChampion.get(norm(name)) ?? rosterChampion.get(norm(name.replace(/\s*\(.*\)\s*$/, '')));
  const taken = new Set(ddChampions.map((e) => exact(e.name ?? '', e.id)).filter(Boolean));
  const close = (name: string) => {
    const n = norm(name);
    const near = (roster?.champions ?? []).filter((c) => !taken.has(c) && n.length >= 3 && (norm(c.name).startsWith(n) || n.startsWith(norm(c.name))));
    return near.length === 1 ? near[0] : undefined;
  };
  const listed = new Set<string>();
  const champions: RawChampion[] = [];
  for (const e of ddChampions) {
    const name = (e.name ?? '').trim();
    const r = exact(name, e.id) ?? close(name);
    // Without a roster (a set CommunityDragon knows too, in tests) the champion's own entry there fills in.
    const p = roster ? undefined : (prevChampions.get(e.id.toLowerCase()) ?? prevChampions.get(norm(name)));
    if (r) listed.add(norm(r.name));
    champions.push({
      apiName: e.id,
      name,
      // An unlockable champion may be listed without a shop cost: the roster has it.
      cost: Number(e.cost) || Number(e.tier) || r?.cost || 0,
      traits: r?.traits ?? p?.traits ?? [],
      role: p?.role ?? null,
      ...(r?.row !== undefined ? { row: r.row } : {}),
      icon: image(e.image),
      squareIcon: image(e.image, 'icon'),
      tileIcon: image(e.image, 'icon'),
      ability: p?.ability ?? { name: '', desc: '' },
      stats: p?.stats ?? {},
    });
  }
  // Champions the roster has and Data Dragon does not (or not yet): under the id the game uses when the roster knows
  // it, else the one it is expected to use.
  for (const r of roster?.champions ?? []) {
    if (listed.has(norm(r.name))) continue;
    // A form of a champion ("Akali (K/DA)") has the champion's picture.
    const art = portraits?.get(norm(r.name)) ?? portraits?.get(norm(r.name.replace(/\s*\(.*\)\s*$/, '')));
    champions.push({ apiName: r.id ?? `DA_${set}_${pascal(r.name)}`, name: r.name, cost: r.cost, traits: r.traits, role: null, ...(r.row !== undefined ? { row: r.row } : {}), icon: art?.splash, squareIcon: art?.square, tileIcon: art?.square, ability: { name: '', desc: '' }, stats: {} });
  }
  if (champions.filter((c) => (c.cost ?? 0) > 0 && c.traits?.length).length < MIN_CHAMPIONS) return null;

  /* ── traits ─────────────────────────────────────────────── */
  const ddTraits = dd ? entries(dd.traits, set, 'traits') : [];
  const ddTrait = new Map(ddTraits.map((t) => [norm(t.name ?? ''), t]));
  const ddTraitById = new Map(ddTraits.map((t) => [t.id.toLowerCase(), t]));
  const traits: RawTrait[] = roster
    ? roster.traits.map((t) => {
        const e = (t.id ? ddTraitById.get(t.id.toLowerCase()) : undefined) ?? ddTrait.get(norm(t.name));
        return { apiName: e?.id ?? t.id ?? `DA_${set}_${pascal(t.name)}`, name: t.name, desc: text(e?.description), icon: image(e?.image), effects: t.breakpoints.map((minUnits) => ({ minUnits })) };
      })
    : ddTraits
        .filter((e) => (e.name ?? '').trim())
        .map((e) => {
          const p = prevTraits.get(e.id.toLowerCase()) ?? prevTraits.get(norm(e.name ?? ''));
          return { apiName: e.id, name: (e.name ?? '').trim(), desc: p?.desc ?? '', icon: image(e.image), effects: p?.effects ?? [] };
        });
  // Traits Riot's files have and the reveal did not name (the later forms of a champion's own trait, a trait an item
  // grants) keep Riot's name and picture and count from one unit, so a board that holds one shows it.
  if (roster) {
    const named = new Set(traits.map((t) => t.apiName.toLowerCase()));
    for (const e of ddTraits) {
      const name = (e.name ?? '').trim();
      if (!name || named.has(e.id.toLowerCase())) continue;
      traits.push({ apiName: e.id, name, desc: text(e.description), icon: image(e.image), effects: [{ minUnits: 1 }] });
    }
  }

  /* ── items ──────────────────────────────────────────────── */
  // The items sets share come from the newest set CommunityDragon has, with their recipes and texts; what belonged to
  // that set alone (its emblems, its potions) stays behind.
  const ofPrevSet = (api: string) =>
    prevNumber !== undefined && prevNumber !== set && new RegExp(`(^TFT${prevNumber}_|_${prevNumber}_|[a-z]${prevNumber}(_|$))`, 'i').test(api);
  const prevAugmentIds = new Set(prevSet?.augments ?? []);
  let shared = (prev?.items ?? []).filter((i) => i?.apiName && !prevAugmentIds.has(i.apiName) && !i.isAugment && !ofPrevSet(i.apiName));
  const ddItems = dd ? entries(dd.items, set, 'items') : [];
  const ddItemByName = new Map(ddItems.map((e) => [norm(e.name ?? ''), e]));
  // The item file of the new game is the list of what the set has. What the older list holds beyond it left the game
  // (Zephyr, Banshee's Veil...): nobody can field those, so they stay out of the catalog. An item stays when Riot's
  // file has its id or its name; its entry under another id stays with it (the older id holds the text and the recipe).
  if (ddItems.length >= MIN_ITEMS && liveSetOnly(ddItems)) {
    const ddIds = new Set(ddItems.map((e) => e.id.toLowerCase()));
    const stays = new Set(shared.filter((i) => ddIds.has(i.apiName.toLowerCase()) || (i.name && ddItemByName.has(norm(i.name)))).map((i) => norm(i.name ?? i.apiName)));
    shared = shared.filter((i) => stays.has(norm(i.name ?? i.apiName)));
    // A name can stand for an older item as well (Zz'Rot Portal was a completed item before it was a support item):
    // where an entry of a kind the site lists has the name, the leftover of no kind goes.
    const listed = new Set(shared.filter((i) => !UNLISTED.has(itemCategory(i))).map((i) => norm(i.name ?? i.apiName)));
    shared = shared.filter((i) => !(itemCategory(i) === 'special' && listed.has(norm(i.name ?? i.apiName))));
  }
  const have = new Set(shared.map((i) => i.apiName.toLowerCase()));
  // The same item under its older id, by name: an entry of a listed kind first, then the one that is not a "DA_" copy
  // (the copies carry no text).
  const order = (i: RawItem) => Number(UNLISTED.has(itemCategory(i))) * 2 + Number(/^da_/i.test(i.apiName));
  const sharedByName = new Map<string, RawItem>();
  for (const i of [...shared].sort((a, b) => order(a) - order(b))) {
    if (i.name && !sharedByName.has(norm(i.name))) sharedByName.set(norm(i.name), i);
  }
  const items: RawItem[] = shared.map((i) => {
    // The picture Riot publishes with the set, when it has the item: CommunityDragon's come from the League client.
    const icon = image(ddItemByName.get(norm(i.name ?? ''))?.image);
    return icon ? { ...i, icon } : i;
  });
  const ownId = new RegExp(`[a-z]${set}_`, 'i');
  for (const e of ddItems) {
    if (have.has(e.id.toLowerCase()) || !(e.name ?? '').trim()) continue;
    // The same item under its older id: its recipe, its text and its kind, so the two are known as one item and
    // boards that name it by the new id count toward it.
    const twin = sharedByName.get(norm(e.name ?? ''));
    const tags = twin?.tags ?? (/^da_component_/i.test(e.id) ? ['component'] : /consumable/i.test(e.id) ? ['consumable'] : []);
    // An item only Riot's file knows is the set's own (an emblem, a scroll one of its traits hands out): its id says
    // so. Anything else without an older entry is not something a unit holds (a chest of loot).
    const unheld = !twin && !tags.length && !ownId.test(e.id) && !/emblem/i.test(`${e.id} ${e.name}`);
    items.push({
      apiName: e.id,
      name: (e.name ?? '').trim(),
      icon: image(e.image) ?? twin?.icon,
      desc: twin?.desc ?? text(e.description),
      composition: twin?.composition ?? [],
      effects: twin?.effects,
      associatedTraits: [],
      tags,
      unique: twin?.unique,
      ...(twin ? { category: itemCategory(twin) } : unheld ? { category: 'special' as const } : {}),
    });
  }
  // How the set's emblems are built, where the roster says: Riot's files give no recipes.
  if (roster?.emblems?.length) {
    const part = (name: string) =>
      items
        .filter((i) => norm(i.name ?? '') === norm(name) && (i.tags ?? []).some((tag) => String(tag).toLowerCase() === 'component'))
        .sort((a, b) => Number(/^da_/i.test(a.apiName)) - Number(/^da_/i.test(b.apiName)))[0]?.apiName;
    for (const recipe of roster.emblems) {
      const tool = part(recipe.with);
      const other = part(recipe.component);
      if (!tool || !other) continue;
      const emblem = norm(`${recipe.trait} Emblem`);
      items.forEach((i, at) => {
        if (norm(i.name ?? '') === emblem && !i.composition?.length) items[at] = { ...i, composition: [tool, other] };
      });
    }
  }

  /* ── augments ───────────────────────────────────────────── */
  const prevAugments = new Map<string, RawItem>();
  for (const i of prev?.items ?? []) {
    if (!i?.apiName || !prevAugmentIds.has(i.apiName)) continue;
    prevAugments.set(i.apiName.toLowerCase(), i);
    if (i.name && !prevAugments.has(`name:${norm(i.name)}`)) prevAugments.set(`name:${norm(i.name)}`, i);
  }
  const ddAugments = dd ? entries(dd.augments, set, 'augments').filter((e) => (e.name ?? '').trim()) : [];
  const augments: RawItem[] = ddAugments.length
    ? ddAugments.map((e) => {
        // The same augment in the set before (most stay from set to set): its tier, and its picture when Riot gives none.
        const p = prevAugments.get(e.id.toLowerCase()) ?? prevAugments.get(`name:${norm(e.name ?? '')}`);
        const desc = text(e.description);
        // Riot's picture names carry the tier for most augments (…_II.png); for the others the older entry's does.
        const tier = tierOf(e.image?.full) ? undefined : (p?.tier ?? tierOf(p?.icon));
        return { apiName: e.id, name: (e.name ?? '').trim(), icon: image(e.image) ?? p?.icon, desc: desc || p?.desc || '', effects: desc ? undefined : p?.effects, isAugment: true, tier };
      })
    : // No Data Dragon yet: the augments of the set before, which mostly stay from set to set.
      [...new Set(prevAugments.values())].filter((a) => !ofPrevSet(a.apiName));

  return {
    origin: dd ? 'ddragon' : 'roster',
    items: [...items, ...augments],
    setData: [{ number: set, mutator: `TFTSet${set}`, champions, traits, items: items.map((i) => i.apiName), augments: augments.map((a) => a.apiName) }],
  };
}

/** A League champion's square portrait and splash art, on Data Dragon. */
export interface LeagueArt {
  square: string;
  splash: string;
}

/**
 * The pictures of League's champions, by name without punctuation ("kaisa", "nunuwillump"), from League's own Data
 * Dragon files. A TFT set fields League champions (under skins of its own), so until Data Dragon has the set's art
 * these show who is who. Units that are not League champions have none. Null when the list cannot be read.
 */
export async function leaguePortraits(): Promise<Map<string, LeagueArt> | null> {
  if (env.ddragonFile) return null;
  const base = env.ddragonUrl;
  const version = ((await getJson<string[]>(`${base}/api/versions.json`)) ?? []).find((v) => typeof v === 'string' && /^\d+\.\d+\.\d+$/.test(v));
  if (!version) return null;
  const list = await getJson<{ data?: Record<string, { id?: string; name?: string; image?: { full?: string } }> }>(`${base}/cdn/${version}/data/en_US/champion.json`);
  const out = new Map<string, LeagueArt>();
  for (const [key, c] of Object.entries(list?.data ?? {})) {
    if (!c?.name || !c.image?.full) continue;
    out.set(norm(c.name), {
      square: `${base}/cdn/${version}/img/champion/${encodeURIComponent(c.image.full)}`,
      splash: `${base}/cdn/img/champion/splash/${encodeURIComponent(c.id ?? key)}_0.jpg`,
    });
  }
  return out.size ? out : null;
}

/**
 * The catalog of a set CommunityDragon's file lacks; null when nothing knows the set. `prev`: the items sets share (that
 * file's newest set, or the copy kept with the site). Throws when Data Dragon does not answer.
 */
export async function alternativeCatalog(set: number, prev: RawCdragon | null): Promise<RawCdragon | null> {
  const dd = await fetchDdragon(set);
  const roster = rosterFor(set);
  // Data Dragon answers and does not have the set yet: the roster alone, with League's portraits.
  const portraits = !dd && roster ? await leaguePortraits().catch(() => null) : null;
  return synthesize(set, dd, roster, prev, portraits);
}
