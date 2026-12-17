import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink } from '@/components/icons';
import { PageHeader } from '@/components/ui';
import { SET19, SET19_BANDS, SET19_CHAMPIONS, SET19_CLASSES, SET19_COSTS, SET19_SOLO, set19Members, type Set19Trait } from '@/content/set19';
import { tryGetStaticData } from '@/lib/static/load';

export const dynamic = 'force-dynamic';

// The set as Riot revealed it (content/set19.ts): who plays in which band, where the breakpoints are, what unlocks
// whom. Riot's files do not say any of it. A name leads to its page of numbers when the game data in use knows it.
export const metadata: Metadata = {
  title: `Set ${SET19.number}: ${SET19.name}`,
  description: `TFT Set ${SET19.number}, ${SET19.name}: how the set works, the 94 champions by cost with their traits, the ${SET19_CHAMPIONS.filter((x) => x.unlock).length} unlock quests, and the bands and classes with their breakpoints.`,
  alternates: { canonical: '/set-19' },
};

const H2 = 'font-sans text-[17px] font-semibold tracking-normal text-moon';
const costColor = (cost: number) => `var(--color-cost-${cost <= 5 ? cost : 6})`;
/** The address of a champion's or a trait's page, by the id the game uses; undefined while the game data lacks it. */
type Pages = (id: string) => string | undefined;

function Traits({ title, note, traits, page }: { title: string; note: string; traits: readonly Set19Trait[]; page: Pages }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className={H2}>{title}</h2>
        <p className="mt-1 text-sm text-lichen">{note}</p>
      </div>
      <ul className="surface divide-y divide-line overflow-hidden rounded-xl">
        {traits.map((trait) => (
          <li key={trait.name} className="grid grid-cols-1 gap-x-6 gap-y-1 px-5 py-3.5 md:grid-cols-[10rem_12.5rem_minmax(0,1fr)] md:items-baseline">
            <div>
              {page(trait.id) ? (
                <Link href={page(trait.id)!} className="text-[15px] font-semibold text-moon transition-colors hover:text-wisp">{trait.name}</Link>
              ) : (
                <span className="text-[15px] font-semibold text-moon">{trait.name}</span>
              )}
              {trait.note && <span className="block text-[13px] leading-snug text-fog">{trait.note}</span>}
            </div>
            <div className="text-sm tabular-nums text-wisp">{trait.breakpoints.join(' / ')}</div>
            <div className="text-sm leading-relaxed text-lichen">
              {set19Members(trait.name).map((x, i) => (
                <span key={x.name}>
                  {i > 0 && ', '}
                  <span style={{ color: costColor(x.cost) }}>{x.name.replace(/ \(.+\)$/, '')}</span>
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function Set19Page() {
  const unlocks = SET19_CHAMPIONS.filter((x) => x.unlock).length;
  // Links only while Set 19 is the set shown: the pages of numbers are that set's.
  const { data } = await tryGetStaticData();
  const live = data?.set.number === SET19.number ? data : null;
  const unitPage = new Map((live?.champions ?? []).map((c) => [c.key, `/units/${c.slug}`]));
  const traitPage = new Map((live?.traits ?? []).map((t) => [t.key, `/traits/${t.slug}`]));
  const unit: Pages = (id) => unitPage.get(id.toLowerCase());
  const trait: Pages = (id) => traitPage.get(id.toLowerCase());
  return (
    <div className="space-y-12">
      <PageHeader title={`Set ${SET19.number}: ${SET19.name}`} description={SET19.intro} />

      <section className="space-y-4">
        <h2 className={H2}>How the set works</h2>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {SET19.mechanics.map((m) => (
            <div key={m.name} className="surface rounded-xl p-5">
              <h3 className="text-[15px] font-semibold">{m.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-lichen">{m.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <div>
          <h2 className={H2}>Champions</h2>
          <p className="mt-1 text-sm text-lichen">
            {SET19_CHAMPIONS.length} champions. {unlocks} of them are unlocked by a quest, written under their traits.
          </p>
        </div>
        {SET19_COSTS.map((cost) => {
          const list = SET19_CHAMPIONS.filter((x) => x.cost === cost);
          return (
            <div key={cost}>
              <h3 className="eyebrow" style={{ color: costColor(cost) }}>
                {cost}-cost <span className="text-fog">· {list.length}</span>
              </h3>
              <ul className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {list.map((x) => (
                  <li key={x.name} className="surface rounded-lg px-3.5 py-2.5" style={{ borderLeftColor: costColor(cost), borderLeftWidth: 2 }}>
                    <div className="flex items-baseline justify-between gap-2">
                      {unit(x.id) ? (
                        <Link href={unit(x.id)!} className="text-[15px] font-semibold text-moon transition-colors hover:text-wisp">{x.name}</Link>
                      ) : (
                        <span className="text-[15px] font-semibold text-moon">{x.name}</span>
                      )}
                      {x.unlock && <span className="eyebrow shrink-0 text-wisp">Unlock</span>}
                    </div>
                    <div className="mt-0.5 text-sm text-lichen">{x.traits.join(' · ')}</div>
                    {x.unlock && <div className="mt-1 text-[13px] leading-snug text-fog">{x.unlock}</div>}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      <Traits title="Bands" note="The 14 origins with breakpoints. Champions are coloured by cost." traits={SET19_BANDS} page={trait} />
      <Traits title="Classes" note="The 14 classes." traits={SET19_CLASSES} page={trait} />

      <section className="space-y-4">
        <div>
          <h2 className={H2}>Solo traits</h2>
          <p className="mt-1 text-sm text-lichen">The {SET19_SOLO.length} traits that belong to a single champion.</p>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {SET19_SOLO.map((s) => (
            <li key={s.trait} className="surface flex items-baseline justify-between gap-3 rounded-lg px-3.5 py-2.5">
              <span className="text-[15px] font-semibold text-moon">{s.trait}</span>
              <span className="text-right text-sm text-lichen">{s.champion}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3 border-t hairline pt-8">
        <h2 className={H2}>What is not here</h2>
        <p className="max-w-3xl text-sm leading-relaxed text-lichen">
          Champion stats, ability values, what each breakpoint grants and how much each quest asks for are in the game,
          but not in the data files Riot publishes for it, so MetaForge does not list them. How everything performs is
          in the <Link href="/meta" className="font-medium text-wisp hover:underline">meta report</Link>, from ranked games.
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {SET19.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-wisp hover:underline">
                {s.label}
                <ExternalLink className="size-3.5" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
        <p className="text-[13px] text-fog">Read from Riot’s reveal of November 15, 2026 and checked against the game data Riot published with the set: the 94 champions, their costs and their ids agree.</p>
      </section>
    </div>
  );
}
