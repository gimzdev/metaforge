import { unstable_cache } from 'next/cache';
import { keepAlive } from '@/lib/keep-alive';

/**
 * Results shared by every server instance through Next's data cache (Vercel's on Vercel, .next/cache elsewhere), so a
 * page view is answered from the cache instead of a fresh read of Postgres. Collection runs refresh the tagged entries
 * (revalidateTag in /api/cron/ingest); `revalidate` is only the fallback age.
 *
 * Next names an entry by the key parts and by the text of the cached function. The build writes that text with other
 * variable names in the pages' code than in the API routes' code: up to 1.0.11 the pages and the API routes each read
 * entries of their own. An API route, asked far less often, then started from an entry days old (the set before, on
 * the days after a set's start) and never got the new set's game data. So the function says one fixed text
 * (SAME_TEXT): every server of every build reads the same entries.
 *
 * A refresh often runs behind an answer: Next starts one when an entry is stale, and some callers do not wait for
 * their read (lib/patches.ts, lib/static/load.ts). The server is kept running until it ends (lib/keep-alive.ts), and a
 * second more for the write of the new entry that follows it.
 *
 * Outside a Next request (scripts/ingest.ts, the local collection timer) there is no data cache: the function runs as is.
 */

/** Stats pages: the meta, champion, item, trait and comp results and the explorer. */
export const STATS_TAG = 'mf-stats';
/** /api/status, the header's data line. */
export const STATUS_TAG = 'mf-status';

/** Bump when a cached result's shape changes, so a deploy never reads entries written by older code. */
const VERSION = 'v1';
/** How long the server is kept running after a refresh ends, for the write of the new entry. */
const WRITE_GRACE_MS = 1_000;
/**
 * What the cached function answers for its own text (see above). It is the text the pages' code had up to 1.0.11, as
 * the build wrote it, so the entries the pages filled are read on by everything. Changing it starts every entry anew.
 */
const SAME_TEXT =
  'async(...b)=>{let i,l,m=`${k}|${JSON.stringify(b)}`;try{i=await a(...b)}catch(b){let a=f.get(m);if(void 0!==a){let c;ret' +
  'urn c=Date.now(),(g.get(k)??0)>c-36e5||(g.set(k,c),console.warn(`[metaforge] ${k}: kept the last good result (${b instan' +
  'ceof Error?b.message:String(b)})`)),a}throw new d(b)}if(j.keep&&!j.keep(i))throw new e(i);let n=JSON.stringify(void 0===' +
  '(l=i)?null:l,(a,b)=>"number"!=typeof b||Number.isFinite(b)?void 0===b?`${c}u`:b:`${c}${b}`);return h(m,n),n}';

// The data cache stores JSON; NaN, ±Infinity and undefined inside arrays would come back as null.
const MARK = '\u0000mf:';
const pack = (value: unknown) =>
  JSON.stringify(value === undefined ? null : value, (_key, v) =>
    typeof v === 'number' && !Number.isFinite(v) ? `${MARK}${v}` : v === undefined ? `${MARK}u` : v,
  );
const unpack = <T>(text: string): T =>
  JSON.parse(text, (_key, v) => {
    if (typeof v !== 'string' || !v.startsWith(MARK)) return v;
    const tag = v.slice(MARK.length);
    return tag === 'u' ? undefined : Number(tag);
  }) as T;

// Thrown out of the cached function so nothing is stored. Next logs these when a background refresh hits one, so they
// are short errors: the payload is not enumerable and never printed.
/** The function threw: rethrown as is, and nothing is cached. */
class Failed extends Error {
  declare readonly error: unknown;
  constructor(error: unknown) {
    super(`shared cache: not stored (${error instanceof Error ? error.message : String(error)})`);
    Object.defineProperty(this, 'error', { value: error });
  }
}
/** A result not worth sharing (it carries a read error): returned once, not cached. */
class Unshared extends Error {
  declare readonly value: unknown;
  constructor(value: unknown) {
    super('shared cache: result not stored (it carries a read error)');
    Object.defineProperty(this, 'value', { value });
  }
}

// The last good result of each entry this instance has seen. When a refresh fails (Riot or the database timing out),
// the cached function hands this back instead of throwing: the page keeps the last good data and Next has no error to
// log on every refresh. One warning per entry and hour says it happened. What is handed back is stored again as the
// entry: an entry whose caller keeps a copy of its own says `fallback: false` and fails instead, so the entry stays
// open for the next server to fill (the game data: a failed download is then not the copy of the next six hours).
const lastGood = new Map<string, string>();
const warned = new Map<string, number>();
function remember(id: string, packed: string) {
  lastGood.delete(id);
  lastGood.set(id, packed);
  if (lastGood.size > 300) lastGood.delete(lastGood.keys().next().value as string); // the oldest goes
}
function quietly(name: string, error: unknown) {
  const now = Date.now();
  if ((warned.get(name) ?? 0) > now - 3_600_000) return;
  warned.set(name, now);
  console.warn(`[metaforge] ${name}: kept the last good result (${error instanceof Error ? error.message : String(error)})`);
}

export function shared<A extends unknown[], R>(
  fn: (...args: A) => Promise<R>,
  key: string[],
  options: { tags: string[]; revalidate: number; keep?: (result: R) => boolean; fallback?: boolean },
): (...args: A) => Promise<R> {
  const name = key.join(' ');
  const compute = async (...args: A) => {
    const id = `${name}|${JSON.stringify(args)}`;
    let result: R;
    try {
      result = await fn(...args);
    } catch (error) {
      const kept = options.fallback === false ? undefined : lastGood.get(id);
      if (kept !== undefined) {
        quietly(name, error);
        return kept;
      }
      throw new Failed(error);
    }
    if (options.keep && !options.keep(result)) throw new Unshared(result);
    const packed = pack(result);
    remember(id, packed);
    return packed;
  };
  const body = (...args: A) => {
    const work = compute(...args);
    keepAlive(work.then(() => new Promise((resolve) => setTimeout(resolve, WRITE_GRACE_MS))));
    return work;
  };
  Object.defineProperty(body, 'toString', { value: () => SAME_TEXT });
  const cached = unstable_cache(body, ['metaforge', VERSION, ...key], { tags: options.tags, revalidate: options.revalidate });
  return async (...args: A) => {
    try {
      const packed = await cached(...args);
      remember(`${name}|${JSON.stringify(args)}`, packed);
      return unpack<R>(packed);
    } catch (error) {
      if (error instanceof Failed) throw error.error;
      if (error instanceof Unshared) return error.value as R;
      // No data cache here (a script, or the local timer): run it directly.
      return fn(...args);
    }
  };
}
