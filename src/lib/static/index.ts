import type { RichText, StaticLite, TraitLite, TraitStyle } from './types';

/** Lookups over game data, memoized per data object. Safe on the server and in the browser. */
export interface StaticIndex<D extends StaticLite = StaticLite> {
  data: D;
  champion: (keyOrSlug: string | null | undefined) => D['champions'][number] | undefined;
  trait: (keyOrSlug: string | null | undefined) => D['traits'][number] | undefined;
  item: (keyOrSlug: string | null | undefined) => D['items'][number] | undefined;
  /** Catalog key for an item id seen in match data (merges mirrored ids), or the id itself. */
  itemKey: (id: string) => string;
  augment: (key: string | null | undefined) => D['augments'][number] | undefined;
  traitByName: (name: string) => D['traits'][number] | undefined;
}

const memo = new WeakMap<object, StaticIndex>();
const compact = (s: string) => s.replace(/[^a-z0-9]/g, '');

/** A game id: "da_19_ahri", "da_ahri19", "tft19_ahri". */
const GAME_ID = /^(tft\d*|da)_/;
/** A game id without its prefix and its set number: the three ids above all give "ahri". */
const bare = (id: string) => compact(id.replace(GAME_ID, '').replace(/\d+/g, ''));

/**
 * Exact key or slug first, then a punctuation-insensitive slug ("kha-zix" finds "khazix"). For items only (`counters`),
 * then the same name with or without a counter: item pages lived at /items/infinity-edge-2 before their slugs were
 * cleaned up, so "infinity-edge-2" finds "infinity-edge" (old links) and the other way round. Champions and traits
 * never had such addresses: /units/lux-2 is not a page.
 *
 * For champions and traits (`set`), last: a game id that names the same thing another way. The game, Riot's files and
 * the catalog do not always spell an id alike ("DA_19_Ahri", "DA_Ahri19", "TFT19_Ahri"), and a catalog put together
 * from the revealed roster has the ids the game is expected to use (lib/static/ddragon.ts). The id's own word and the
 * name shown both count ("da_19_slayer" finds the trait whose id is "da_mosher19"). An id of another set never
 * matches, and neither does a name two entries share.
 */
function lookup<T extends { key: string; slug?: string }>(list: T[], counters = false, set?: number) {
  const map = new Map<string, T>();
  const loose = new Map<string, T>();
  const named = new Map<string, T | null>();
  for (const e of list) map.set(e.key, e);
  for (const e of list) {
    if (set !== undefined && GAME_ID.test(e.key)) {
      const b = bare(e.key);
      if (b) named.set(b, named.has(b) ? null : e);
      // By the name shown as well: an id is not always built on it ("da_mosher19" is Slayer, "da_nunu19" Nunu & Willump).
      const n = e.slug ? compact(e.slug) : '';
      if (n && n !== b) named.set(n, named.has(n) ? null : e);
    }
    if (!e.slug) continue;
    if (!map.has(e.slug)) map.set(e.slug, e);
    const c = compact(e.slug);
    if (c && !loose.has(c)) loose.set(c, e);
  }
  return (q: string | null | undefined) => {
    if (!q) return undefined;
    const lower = q.toLowerCase();
    const hit = map.get(lower) ?? loose.get(compact(lower));
    if (hit) return hit;
    if (set !== undefined && GAME_ID.test(lower)) {
      const numbers = lower.match(/\d+/g);
      const same = !numbers || numbers.some((n) => Number(n) === set) ? named.get(bare(lower)) : undefined;
      if (same) return same;
    }
    if (!counters) return undefined;
    const counted = /^(.+)-\d+$/.exec(lower);
    return counted ? map.get(counted[1]) : map.get(`${lower}-2`);
  };
}

/** Words that identify an emblem's trait in ids like DA_18_EmblemSlayer or TFT18_Item_SlayerEmblemItem. */
export function emblemToken(key: string): string {
  return compact(key.toLowerCase().replace(/^(tft\d*_item_|tft\d*_|da_\d*_?)/, '').replace(/^emblem/, '').replace(/(emblemitem|emblem|item)$/, ''));
}

export function indexStatic<D extends StaticLite>(data: D): StaticIndex<D> {
  const hit = memo.get(data);
  if (hit) return hit as unknown as StaticIndex<D>;
  const byTraitName = new Map(data.traits.map((t) => [t.name.toLowerCase(), t]));
  const items = lookup(data.items, true);
  const emblems = new Map<string, D['items'][number]>();
  for (const i of data.items) if (i.category === 'emblem') emblems.set(emblemToken(i.key), i);
  const item = (q: string | null | undefined) => {
    if (!q) return undefined;
    const lower = q.toLowerCase();
    const alias = data.itemAliases[lower];
    // Emblem ids differ between the catalog and match data in some sets: match on the trait word.
    return items(lower) ?? (alias ? items(alias) : undefined) ?? (lower.includes('emblem') ? emblems.get(emblemToken(lower)) : undefined);
  };
  const index: StaticIndex<D> = {
    data,
    champion: lookup(data.champions, false, data.set.number),
    trait: lookup(data.traits, false, data.set.number),
    item,
    itemKey: (id) => item(id)?.key ?? id.toLowerCase(),
    augment: lookup(data.augments),
    traitByName: (name) => byTraitName.get(name.toLowerCase()),
  };
  memo.set(data, index as unknown as StaticIndex);
  return index;
}

/* ── The index anywhere ─────────────────────────────────── */

let pageData: StaticLite | null = null;

/** Set by <Providers> from the page's lite data (in the browser and when client components render on the server). */
export function setPageStatic(data: StaticLite) {
  pageData = data;
}

/** Game data without a hook or prop: the page's lite data in client components, the server's copy in server components. */
export function currentIndex(): StaticIndex {
  const bag = (globalThis as { __metaforge?: Record<string, { data?: StaticLite | null } | undefined> }).__metaforge;
  const data = pageData ?? bag?.['static-data']?.data;
  if (!data) throw new Error('Game data is not loaded yet');
  return indexStatic(data);
}

/* ── Display helpers ────────────────────────────────────── */

const CDRAGON = 'https://raw.communitydragon.org/latest/game/';

/** Game art is stored as a path under CommunityDragon's game folder; full URLs pass through. */
export function cdn(path: string | null | undefined): string | null {
  return !path ? null : /^https?:\/\//.test(path) ? path : CDRAGON + path;
}

/** Banner art URLs in the order to try them: the splash and its usual siblings, then (unless `portraits` is false) portraits. */
export function splashSources(
  c: { splash: string | null; tile?: string | null; icon?: string | null } | undefined | null,
  { portraits = true }: { portraits?: boolean } = {},
): string[] {
  const sibling = (name: string) => c?.splash?.replace(/splash_centered_0/i, name);
  const paths = [c?.splash, sibling('splash_uncentered_0'), sibling('splash_tile_0'), ...(portraits ? [c?.tile, c?.icon] : [])];
  return paths.map((p) => cdn(p)).filter((u, i, all): u is string => Boolean(u) && all.indexOf(u) === i);
}

/**
 * Whether the game data says where champions stand. Rows come from each champion's range and durability
 * (lib/static/normalize.ts); a set read from Riot's files has neither, every champion is then on the same row, and no
 * board is recommended for it.
 */
export function knowsPositions(data: StaticLite): boolean {
  return data.champions.some((c) => c.row !== 1);
}

/** The champion costs of the set, in order: 1 to 5, and what a set adds to them (Set 19 has 7-costs). */
export function costsOf(data: StaticLite): number[] {
  return [...new Set(data.champions.map((c) => c.cost))].sort((a, b) => a - b);
}

export function costColor(cost: number): string {
  return cost >= 1 && cost <= 5 ? `var(--color-cost-${cost})` : 'var(--color-cost-6)';
}

const MATCH_STYLE: Record<number, TraitStyle> = { 0: 'inactive', 1: 'bronze', 2: 'silver', 3: 'gold', 4: 'prismatic' };

/** Visual style of a trait at a breakpoint (1-based tier) or from a match's style number. */
export function styleFor(trait: TraitLite, tier?: number, matchStyle?: number): TraitStyle {
  if (trait.kind === 'unique' && (tier ?? 0) > 0) return 'unique';
  if (matchStyle !== undefined) return MATCH_STYLE[matchStyle] ?? 'bronze';
  if (!tier) return 'inactive';
  return trait.effects[Math.min(tier, trait.effects.length) - 1]?.style ?? 'bronze';
}

export const traitKindLabel = (t: TraitLite) => (t.kind === 'trait' ? 'synergy' : t.kind);

export function plainText(rich: RichText | undefined): string {
  return (rich ?? []).map((s) => (s.k === 'n' ? ' ' : (s.v ?? ''))).join('').replace(/\s+/g, ' ').trim();
}
