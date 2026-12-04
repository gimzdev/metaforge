/**
 * Patch news summarized from Riot's notes, for Set 18 and for Set 19 from its launch; the patch calendar lives in
 * src/config/game.ts. Targets use in-game names so the page can attach the right icon and link.
 */

/** buff and nerf are from the player's point of view; change is a sideways adjustment. */
export type ChangeKind = 'buff' | 'nerf' | 'change' | 'revert' | 'disabled' | 'new' | 'fix';

export interface Change {
  /** Champion, trait, item or augment as named in game, or a system ("Leveling"). */
  target: string;
  kind: ChangeKind;
  /** What changed, e.g. "Ability damage". */
  what: string;
  from?: string;
  to?: string;
  /** Extra context shown under the line. */
  note?: string;
}

export interface ChangeGroup {
  title: string;
  /** Which catalog the targets are looked up in for icons and links. */
  type: 'unit' | 'trait' | 'item' | 'augment' | 'other';
  changes: Change[];
}

export interface PatchNote {
  id: string;
  label: string;
  title: string;
  /** UTC date the change went live (YYYY-MM-DD) */
  date: string;
  kind: 'launch' | 'patch' | 'mid-patch' | 'hotfix';
  summary: string;
  groups: ChangeGroup[];
  source: { label: string; url: string };
}

const PATCH_18_3_URL = 'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/teamfight-tactics-patch-18-3/';
const PATCH_18_4_URL = 'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/teamfight-tactics-patch-18-4/';
const PATCH_18_5_URL = 'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/teamfight-tactics-patch-18-5/';
const PATCH_18_6_URL = 'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/teamfight-tactics-patch-18-6/';
const PATCH_18_7_URL = 'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/teamfight-tactics-patch-18-7/';
const PATCH_19_1_URL = 'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/teamfight-tactics-patch-19-1/';

// Newest first, and only patches whose notes Riot has published: an entry is written from those notes, never from the
// schedule. (Riot's schedule had 18.7 on November 11; its notes came out on November 17 and it went live on the 18th.)
/** The set the overview and the circuit below are about. On another set the pages say so instead of showing them as its own. */
export const NOTES_SET = 18;
/** The set a note belongs to: the first number of its label ("19.1" is Set 19's). */
export const noteSet = (note: Pick<PatchNote, 'label'>) => Number(note.label.split('.')[0]);
/** Where Riot publishes every TFT patch's notes. */
export const RIOT_PATCH_NOTES_URL = 'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/';

export const PATCH_NOTES: PatchNote[] = [
  {
    id: '19-1',
    label: '19.1',
    title: 'Prismatic Tour arrives',
    date: '2026-12-02',
    kind: 'launch',
    summary:
      'Set 19 launches with 94 champions and the return of unlocks. Riot’s notes for this patch cover the systems around the new roster, not the roster itself: level 8 costs 60 XP again, the all-2-cost and all-3-cost carousels are gone, five opening encounters are new, and twelve core items change, with Deathblade and Rabadon’s Deathcap trading their Damage Amp for more of their own stat. Five bands reach their Prismatic tier only through a quest. Known at launch: arena intro previews are off until 19.2, and Riot is looking into rare crashes that may come from third-party overlays.',
    groups: [
      {
        title: 'New in this set',
        type: 'other',
        changes: [
          {
            target: 'Unlocks',
            kind: 'new',
            what: 'Some champions reach your shop only once you complete their quest',
            note: 'An unlocked champion shows up in the rightmost shop slot on your next roll and comes from one pool shared by everyone who unlocked it. Until you buy it, it appears less often, down to 20% of the usual rate. Unlocked champions of 5 gold and more have 9 copies.',
          },
          {
            target: 'Prismatic quests',
            kind: 'new',
            what: 'Heartsteel, K/DA, Pentakill, True Damage and Ionic Spark reach their Prismatic tier only through a quest',
            note: 'The quests are offered as Prismatic augments.',
          },
          { target: 'Music', kind: 'new', what: 'The soundtrack changes with every change to your board' },
          { target: 'Tour Collection', kind: 'new', what: 'A room of your own to decorate as you play the set, with more than 70 options' },
          { target: 'Pings', kind: 'new', what: 'Pings are back, and the scoreboard shows who pinged' },
        ],
      },
      {
        title: 'Systems',
        type: 'other',
        changes: [
          { target: 'Leveling', kind: 'nerf', what: 'XP from level 7 to 8', from: '56', to: '60', note: 'The cost it had before Enchanted Wilds.' },
          { target: 'Stage 1', kind: 'change', what: 'The opener that gave a single item component from the minion rounds is removed' },
          { target: 'Carousel', kind: 'change', what: 'The all-2-cost carousel of Stage 2 and the all-3-cost carousel of Stage 3 are removed' },
          { target: 'Carousel', kind: 'change', what: 'From Stage 4 on, the carousel with more 5-costs is less likely' },
          { target: 'Training Dummy', kind: 'buff', what: 'Health', from: '550', to: '650' },
        ],
      },
      {
        title: 'Encounters',
        type: 'other',
        changes: [
          { target: 'Beat Drop', kind: 'new', what: 'An orb of powerful loot at 40 player Health' },
          { target: 'Prismatic Tour', kind: 'new', what: 'Every augment this game is Prismatic, and you gain three 1-cost Prismatic Tour members' },
          { target: 'Lucky Treasure', kind: 'new', what: 'Every player gets a Radiant Lucky Item Chest on 3-5' },
          { target: 'Star Attraction', kind: 'new', what: 'You gain a 5-cost champion holding a recommended item; it cannot be fielded before 4-6' },
          { target: 'Superstar', kind: 'new', what: 'You gain another copy of your starting champion every 2 combats' },
          { target: 'Augment Crescendo', kind: 'new', what: 'Returns: this game’s augments are Silver, Gold and Prismatic' },
          { target: 'Gwen’s Gift', kind: 'new', what: 'Returns: after the first 2 carousels, Gwen gives a component and special scissors' },
          { target: 'Scuttle Party', kind: 'new', what: 'Returns: Scuttlecrabs replace the PvE rounds and drop bonus loot' },
          { target: 'Item Forge', kind: 'change', what: 'Now gives two random completed items and 2 Reforgers on 3-3' },
        ],
      },
      {
        title: 'Items',
        type: 'item',
        changes: [
          { target: 'Archangel’s Staff', kind: 'change', what: 'Stacks Ability Power even when equipped during combat' },
          { target: 'Bloodthirster', kind: 'nerf', what: 'AD and AP', from: '18%', to: '15%' },
          { target: 'Bloodthirster', kind: 'nerf', what: 'Shield, % of max Health', from: '30%', to: '25%' },
          { target: 'Bloodthirster', kind: 'buff', what: 'Gains 15% Omnivamp after its shield triggers' },
          { target: 'Blue Buff', kind: 'nerf', what: 'No longer raises AD and AP from all sources' },
          { target: 'Blue Buff', kind: 'buff', what: 'Grants 10 Mana at combat start' },
          { target: 'Blue Buff', kind: 'buff', what: 'Mana regeneration', from: '5', to: '6' },
          { target: 'Crownguard', kind: 'nerf', what: 'No longer grants AP when its shield expires' },
          { target: 'Crownguard', kind: 'nerf', what: 'AP', from: '20', to: '10' },
          { target: 'Crownguard', kind: 'buff', what: 'Health', from: '100', to: '150' },
          { target: 'Crownguard', kind: 'buff', what: 'Grants 20% more healing and shielding from all sources' },
          { target: 'Deathblade', kind: 'buff', what: 'Attack Damage', from: '55%', to: '60%' },
          { target: 'Deathblade', kind: 'change', what: 'Trades its Damage Amp for 15% more Attack Damage from all sources' },
          { target: 'Evenshroud', kind: 'change', what: 'Its bonus resists run from combat start, equipped then or not' },
          { target: 'Ionic Spark', kind: 'buff', what: 'Health', from: '250', to: '350' },
          { target: 'Protector’s Vow', kind: 'change', what: 'Its combat-start Mana is granted at combat start only' },
          { target: 'Quicksilver', kind: 'change', what: 'Its Unstoppable time runs from combat start, equipped then or not' },
          { target: 'Rabadon’s Deathcap', kind: 'buff', what: 'Ability Power', from: '55%', to: '60%' },
          { target: 'Rabadon’s Deathcap', kind: 'change', what: 'Trades its Damage Amp for 15% more Ability Power from all sources' },
          { target: 'Spear of Shojin', kind: 'buff', what: 'AD and AP', from: '15%', to: '18%' },
          { target: 'Titan’s Resolve', kind: 'change', what: 'Trades the 10% Damage Amp at full stacks for 15% bonus Health', note: 'Riot wants it to be a sturdier option built from a Recurve Bow.' },
        ],
      },
      {
        title: 'Radiant items',
        type: 'item',
        changes: [
          { target: 'Radiant Bloodthirster', kind: 'nerf', what: 'AD and AP', from: '40%', to: '30%' },
          { target: 'Radiant Bloodthirster', kind: 'nerf', what: 'Shield, % of max Health', from: '60%', to: '50%' },
          { target: 'Radiant Bloodthirster', kind: 'buff', what: 'Gains 30% Omnivamp after its shield triggers' },
          { target: 'Radiant Blue Buff', kind: 'buff', what: 'AD and AP', from: '25%', to: '40%' },
          { target: 'Radiant Blue Buff', kind: 'buff', what: 'Mana regeneration', from: '10', to: '12' },
          { target: 'Radiant Blue Buff', kind: 'change', what: 'Grants 20 Mana at combat start and no longer raises AD and AP from all sources' },
          { target: 'Radiant Crownguard', kind: 'nerf', what: 'AP', from: '40', to: '10' },
          { target: 'Radiant Crownguard', kind: 'nerf', what: 'Armor', from: '40', to: '20' },
          { target: 'Radiant Crownguard', kind: 'nerf', what: 'Shield, % of max Health', from: '50%', to: '30%' },
          { target: 'Radiant Crownguard', kind: 'change', what: 'Grants 50% more healing and shielding from all sources and no AP when its shield expires' },
          { target: 'Radiant Deathblade', kind: 'change', what: 'Trades its Damage Amp for 30% more Attack Damage from all sources' },
          { target: 'Radiant Ionic Spark', kind: 'buff', what: 'Health', from: '500', to: '700' },
          { target: 'Radiant Rabadon’s Deathcap', kind: 'buff', what: 'Ability Power', from: '100', to: '115' },
          { target: 'Radiant Rabadon’s Deathcap', kind: 'change', what: 'Trades its Damage Amp for 30% more Ability Power from all sources' },
          { target: 'Radiant Spear of Shojin', kind: 'buff', what: 'AD and AP', from: '18%', to: '35%' },
          { target: 'Radiant Titan’s Resolve', kind: 'change', what: 'Trades the 20% Damage Amp at full stacks for 30% bonus Health' },
          { target: 'Other Radiant items', kind: 'change', what: 'Archangel’s Staff, Evenshroud, Protector’s Vow and Quicksilver get the same timing changes as their base items' },
        ],
      },
      {
        title: 'Artifacts',
        type: 'item',
        changes: [
          { target: 'Cappa Juice', kind: 'new', what: 'Returns' },
          { target: 'Death’s Defiance', kind: 'new', what: 'Returns' },
          { target: 'Blighting Jewel', kind: 'change', what: 'Its internal cooldown now applies to damage over time only, which can trigger on each enemy once every 0.5 seconds' },
          { target: 'Eternal Pact', kind: 'change', what: 'Tooltip: it still forms a pact when equipped during combat' },
          { target: 'Talisman of Ascension', kind: 'change', what: 'Its timer runs only while equipped, not on the bench' },
          { target: 'Void Gauntlet', kind: 'change', what: 'Tooltip: it still stores the initial Health when equipped during combat' },
          { target: 'Zhonya’s Paradox', kind: 'buff', what: 'Its holder is now Unstoppable as well as invulnerable' },
        ],
      },
      {
        title: 'Augments',
        type: 'augment',
        changes: [
          { target: 'Advanced Loan', kind: 'buff', what: 'Gold', from: '22', to: '24' },
          { target: 'Bonus Gifts', kind: 'buff', what: 'Chance to trigger', from: '25%', to: '35%' },
          { target: 'Bonus Gifts', kind: 'nerf', what: 'Orbs from outside the PvE rounds are less likely to drop a bonus orb', note: 'Traits drop orbs now, as Collab does. Its tooltip is updated in 19.2.' },
          { target: 'Double Trouble', kind: 'buff', what: 'All stats', from: '25', to: '30' },
          { target: 'Flexible', kind: 'nerf', what: 'Health per emblem', from: '30', to: '18' },
          { target: 'Good For Something', kind: 'buff', what: 'Drop chance', from: '40%', to: '45%' },
          { target: 'Recombobulator', kind: 'change', what: 'Units recombobulate earlier' },
          { target: 'Staffsmith', kind: 'change', what: 'The second item comes one turn later' },
          { target: 'Swordsmith', kind: 'change', what: 'The second item comes one turn later' },
          { target: 'Soul Awakening', kind: 'nerf', what: 'True damage at max stacks', from: '12%', to: '10%' },
          { target: 'Spirit of Redemption', kind: 'nerf', what: 'Healing', from: '9%', to: '8%' },
          { target: 'Trait Ladder', kind: 'change', what: 'Breakpoints 10, 11 and 12 are removed' },
          { target: 'Trait Ladder', kind: 'buff', what: 'Reward at 9', from: 'two 5-costs, 2 gold', to: 'three 5-costs, 20 gold, a Lucky Item Chest' },
          { target: 'Trait Ladder', kind: 'buff', what: 'Reward at 13', from: '8 gold, a Remover, 4 components', to: 'Radiant Thief’s Gloves, a Champion Duplicator, 30 gold, a Remover' },
          { target: 'U.R.F', kind: 'change', what: 'Tooltip: it is not limited to once per champion' },
          { target: 'Verticality', kind: 'nerf', what: 'AD and AP', from: '1.5/2.5/4', to: '1/2/3.5' },
          { target: 'Verticality', kind: 'nerf', what: 'Resists', from: '1.5/2/3.5', to: '1.5/2/3' },
          { target: 'Boxing Lessons', kind: 'buff', what: 'Now affects every ally, summons included, not only champions' },
          { target: 'Hold the Line', kind: 'buff', what: 'Now affects every ally, summons included, not only champions' },
          { target: 'Group Hug', kind: 'buff', what: 'Now affects every ally, summons included, not only champions' },
          { target: 'Caretaker’s Ally', kind: 'change', what: 'Now names the champion it grants' },
          { target: 'FOURcing', kind: 'change', what: 'Now names the champion it grants' },
          { target: 'Augment names', kind: 'change', what: 'The lowest tier of an augment with several tiers no longer carries an "I"' },
        ],
      },
      {
        title: 'Missions and client',
        type: 'other',
        changes: [
          {
            target: 'Appreciation missions',
            kind: 'new',
            what: 'Play 1 game of Set 19 for 500 Treasure Tokens and 20 games for a random Mythic Chibi',
            note: 'Owners of a Mythic Tactician or Arena from before 18.7 also get 2 Mythic Medallions, and owners of a Prestige Tactician get Chibi Ionic Spark Briar.',
          },
          { target: 'Mobile', kind: 'change', what: 'A one-time file repair runs when the set releases, from about 30 seconds to a few minutes, before the patch downloads' },
          { target: 'Android', kind: 'change', what: 'Less hitching during combat rounds' },
          { target: 'Cosmetics', kind: 'new', what: '202 cosmetics converted in this patch', note: 'Among them 167 Little Legends, 22 Booms and 13 Arenas. Riot says 99% of the catalog now runs on Unreal.' },
        ],
      },
      {
        title: 'Bug fixes',
        type: 'other',
        changes: [
          { target: 'Bug fix', kind: 'fix', what: 'Champions no longer freeze when stunned, when their path is blocked or with Thief’s Gloves.' },
          { target: 'Bug fix', kind: 'fix', what: 'Champions no longer turn to the bench when the last enemy alive cannot be targeted.' },
          { target: 'Bug fix', kind: 'fix', what: 'Quicksilver no longer runs on the bench, Radiant Bramble Vest stacks additively and Striker’s Flail stacks correctly.' },
          { target: 'Bug fix', kind: 'fix', what: 'Soul Awakening no longer starts fully stacked, and Verticality survives an item completed during combat.' },
          { target: 'Bug fix', kind: 'fix', what: 'Investment Strategy’s Health, Comeback Story’s Attack Speed, Money Hungry and Gilded Steel are fixed.' },
          { target: 'Bug fix', kind: 'fix', what: 'The augment armory stays open for the whole round, and the team planner no longer flashes or scrolls wrong.' },
          { target: 'Bug fix', kind: 'fix', what: 'Removers and Reforgers work on benched champions during a carousel.' },
          { target: 'Bug fix', kind: 'fix', what: 'Double Up: a lobby with an odd number of players says why it cannot queue, and Duo Queue gives two copies of the same component.' },
          { target: 'Bug fix', kind: 'fix', what: 'Tocker’s Trials no longer says “Legendary” for a lower result.' },
        ],
      },
    ],
    source: { label: 'Official 19.1 patch notes', url: PATCH_19_1_URL },
  },
  {
    id: '18-7',
    label: '18.7',
    title: 'Cheap champions up, Sprykin and Elderwood down, and TFT is back on Mac',
    date: '2026-11-18',
    kind: 'patch',
    summary:
      'The last patch of Enchanted Wilds, and a wild one on purpose. Thirteen champions get buffs, eleven of them 1- and 2-costs; Coven, Inferno and Primal get stronger and the last Fae threshold comes within reach. Kennen joins Sprykin and Ivern joins Elderwood, so both traits are trimmed, Riftbeast 7 gives a little less and Krug becomes a Summoner. Reforging an item twice no longer gives back what it was, TFT runs natively on Macs with M-series chips again, and a new Auto mode picks the graphics settings for your device.',
    groups: [
      {
        title: 'Systems',
        type: 'other',
        changes: [
          { target: 'Reforgers', kind: 'change', what: 'Reforging an item again no longer gives back what it was before', note: 'A Bow reforged into a Sword cannot become a Bow again on the next reforge.' },
          { target: 'macOS', kind: 'new', what: 'Native Mac support returns, for Macs with M-series chips, now with Retina displays', note: 'Riot’s support article, linked from its notes, lists the specs and the display modes.' },
          { target: 'Auto settings', kind: 'new', what: 'A new Auto mode sets effects quality, resolution quality and the frame rate cap to fit your device; players are moved to it in 18.7', note: 'You can switch to Custom. Battery saver and the mobile performance mode are not affected.' },
          { target: 'Mobile', kind: 'change', what: 'Rendering resolution is fixed on devices that ran below the intended one, some devices now default to 30 FPS, and resolution quality is a setting of its own' },
          { target: 'Performance', kind: 'change', what: 'Smoother play overall, with less hitching on OpenGL devices' },
          { target: 'Cosmetics', kind: 'new', what: '476 cosmetics converted in this patch', note: 'Among them 374 Little Legends, 48 Booms, 22 base Chibis, 10 Portals and 4 base Unbound.' },
        ],
      },
      {
        title: 'Traits',
        type: 'trait',
        changes: [
          { target: 'Coven', kind: 'buff', what: 'Essence per loss', from: '22/28/35/60', to: '22/28/35/70' },
          { target: 'Eclipse', kind: 'nerf', what: 'Initial delay before execution', from: '8 seconds', to: '9 seconds' },
          { target: 'Eclipse', kind: 'buff', what: 'Time between repeated executions', from: '3.5 seconds', to: '3 seconds' },
          { target: 'Elderwood', kind: 'nerf', what: 'Bonus tree Health at 5', from: '200', to: '125' },
          { target: 'Elderwood', kind: 'nerf', what: 'Deepwood Protector base Health', from: '450', to: '375' },
          { target: 'Fae', kind: 'buff', what: 'Final threshold', from: '888,888', to: '720,000', note: 'It pays out a large sum of gold. It was nearly out of reach and is now possible on a very high roll.' },
          { target: 'Inferno', kind: 'buff', what: 'Burn, % of max Health', from: '1/1/3/4%', to: '1/1/4/5%' },
          { target: 'Primal', kind: 'buff', what: 'Most components the Phoenix gives', from: '4', to: '6' },
          { target: 'Primal', kind: 'buff', what: 'Phoenix kills per component', from: '14', to: '12' },
          { target: 'Riftbeast', kind: 'nerf', what: 'AD/AP at 7', from: '5%', to: '4%' },
          { target: 'Sprykin', kind: 'nerf', what: 'Bonus Health', from: '15/40/55%', to: '15/40/45%' },
          { target: 'Sprykin', kind: 'nerf', what: 'Bonus Attack Speed', from: '15/35/55%', to: '15/35/45%' },
          { target: 'Sprykin', kind: 'nerf', what: 'Bonus at 7', from: '100%', to: '75%' },
        ],
      },
      {
        title: 'Champions',
        type: 'unit',
        changes: [
          { target: 'Cinderling', kind: 'buff', what: 'Spell damage', from: '310/465/700/1200 AD', to: '330/495/745/1265 AD' },
          { target: 'Kobuko', kind: 'buff', what: 'Spell damage', from: '70/105/150 AP', to: '80/120/180 AP', note: 'Riot’s notes misprint the new 4-star value (it was 255), so it is left out here.' },
          { target: 'Kobuko', kind: 'buff', what: 'Spell damage from Health', from: '10%', to: '15%' },
          { target: 'Leona', kind: 'buff', what: 'Spell damage, Armor ratio', from: '1.5/2.7/4.06', to: '1.8/3/4.36' },
          { target: 'Ornn', kind: 'buff', what: 'Artifact thresholds', from: '90,000/230,000/410,000', to: '90,000/210,000/370,000', note: 'So that Ornn can forge several Artifacts in a game again.' },
          { target: 'Pebbles', kind: 'buff', what: 'Spell damage', from: '160/240/360/615 AP', to: '170/255/385/655 AP' },
          { target: 'Elise', kind: 'buff', what: 'Spell damage', from: '35/50/80/110 AP', to: '40/60/90/130 AP' },
          { target: 'Kayle', kind: 'buff', what: 'On-hit spell damage', from: '65/97/110/115 AP', to: '68/102/115/120 AP' },
          { target: 'LeBlanc', kind: 'buff', what: 'Her unit printing is slightly better' },
          { target: 'Teemo', kind: 'buff', what: 'Shroom print chance', from: '10/12/15%', to: '12/15/18%' },
          { target: 'Teemo', kind: 'buff', what: 'Shrooms are larger' },
          { target: 'Scuttlecrab', kind: 'buff', what: 'Now attacks while burrowed' },
          { target: 'Scuttlecrab', kind: 'buff', what: 'Base AD', from: '50/75/112.5/168.75', to: '60/90/135/202.5' },
          { target: 'Warwick', kind: 'buff', what: 'Bite damage', from: '230/345/535/910', to: '230/345/560/950' },
          { target: 'Kha’Zix', kind: 'buff', what: 'Base damage', from: '230/310/450 AP', to: '240/325/480 AP' },
          { target: 'Kha’Zix', kind: 'buff', what: 'Isolated damage', from: '250/350/530 AP', to: '260/360/540 AP' },
          { target: 'Krug', kind: 'change', what: 'Gains the Summoner trait', note: 'With Summoner active it works the way Yorick does.' },
          { target: 'Krug', kind: 'buff', what: 'Kruglettes’ max Health when summoned', to: '+15%' },
          { target: 'Krug', kind: 'nerf', what: 'Kruglette base Health', from: '50/100/180', to: '50/75/150' },
          { target: 'Aphelios', kind: 'buff', what: 'Lunar Blast damage', from: '450/675', to: '500/750' },
          { target: 'Kennen', kind: 'change', what: 'Gains the Sprykin trait' },
          { target: 'Ivern', kind: 'change', what: 'Gains the Elderwood trait' },
        ],
      },
      {
        title: 'Augments',
        type: 'augment',
        changes: [
          { target: 'Advanced Loan', kind: 'buff', what: 'Gold', from: '20', to: '22' },
          { target: 'Comeback Story', kind: 'buff', what: 'Attack Speed per missing Health', from: '0.3%', to: '0.4%' },
          { target: 'Corrosion', kind: 'nerf', what: 'Resists removed every 2 seconds', from: '4', to: '3' },
          { target: 'Electrocharge II', kind: 'nerf', what: 'Damage by stage', from: '80/110/140', to: '65/90/120' },
          { target: 'Expected Unexpectedness', kind: 'change', what: 'Shorter delay between dice rolls' },
          { target: 'Focused Fire', kind: 'nerf', what: 'Attack Damage every 5 seconds', from: '5%', to: '4%' },
          { target: 'Forged In Strength', kind: 'buff', what: 'Components', from: '2', to: '3' },
          { target: 'Investment Strategy I', kind: 'nerf', what: 'Max Health per interest', from: '9', to: '8' },
          { target: 'Investment Strategy I', kind: 'fix', what: 'Its bonus Health now works with percent-Health sources' },
          { target: 'Investment Strategy II', kind: 'nerf', what: 'Max Health per interest', from: '12', to: '10' },
          { target: 'Investment Strategy II', kind: 'fix', what: 'Its bonus Health now works with percent-Health sources' },
          { target: 'NO SCOUT NO PIVOT', kind: 'change', what: 'Tooltip updated' },
          { target: 'Pandora’s Items II++', kind: 'buff', what: 'Gold granted', from: '6', to: '7' },
          { target: 'We Stick Together', kind: 'nerf', what: 'Attack Speed', from: '30%', to: '25%' },
        ],
      },
      {
        title: 'Bug fixes',
        type: 'other',
        changes: [
          { target: 'Bug fix', kind: 'fix', what: 'Escape cancels an armory choice you have not confirmed yet.' },
          { target: 'Bug fix', kind: 'fix', what: 'An opponent’s Health updates correctly after you win, arenas sit better centered and dialogs close every time.' },
          { target: 'Bug fix', kind: 'fix', what: 'Seeker’s Armguard no longer stacks on takedowns of units outside the fight, such as Elderwood plants.' },
          { target: 'Bug fix', kind: 'fix', what: 'Banked mana no longer carries over from one combat to the next.' },
          { target: 'Bug fix', kind: 'fix', what: 'Slightly Magic Roll’s Hugify works on ghost armies, and Magic Roll’s golden egg works.' },
          { target: 'Bug fix', kind: 'fix', what: 'Golden Gamble plays its coin flip effect, and one more Nesting Anvils edge case is closed.' },
          { target: 'Bug fix', kind: 'fix', what: 'The 4-2 augment armory opens even when an anvil armory times out as the round starts, and augment descriptions sit in boxes of one size.' },
          { target: 'Bug fix', kind: 'fix', what: 'Coven’s cashout armory shows the 500 cashout at 500, not 450.' },
          { target: 'Bug fix', kind: 'fix', what: 'Several crashes are fixed.' },
        ],
      },
    ],
    source: { label: 'Official 18.7 patch notes', url: PATCH_18_7_URL },
  },
  {
    id: '18-6',
    label: '18.6',
    title: 'Blossom and Sprykin up, Elderwood 9 down, and TFT gets its own client',
    date: '2026-11-04',
    kind: 'patch',
    summary:
      'The Tactician’s Crown patch, and a small one by design. Blossom at its top breakpoints and ranged Sprykin get stronger, the Elderwood 9 health bonus drops from 25% to 10%, six units get buffs, Embiggen comes down and two Wisps cost more. TFT also moves to its own PC client, a larger download than usual. The B and C updates that followed fix bugs and the client only.',
    groups: [
      {
        title: 'Traits',
        type: 'trait',
        changes: [
          { target: 'Blossom', kind: 'buff', what: 'AD and AP', from: '12/30/50/55%', to: '12/30/55/65%' },
          { target: 'Elderwood', kind: 'nerf', what: 'Health bonus at 9', from: '25%', to: '10%' },
          { target: 'Sprykin', kind: 'buff', what: 'Ranged BFF AD and AP', from: '15/28/33%', to: '15/30/38%' },
        ],
      },
      {
        title: 'Champions',
        type: 'unit',
        changes: [
          { target: 'Kobuko', kind: 'buff', what: 'Spell healing', from: '285/335/480 AP', to: '300/350/550 AP' },
          { target: 'Rek’Sai', kind: 'buff', what: 'Spell healing', from: '10/14/20 AP', to: '10/16/24 AP' },
          { target: 'Murkwolf', kind: 'buff', what: 'Empowered attack damage', from: '65/100/160 AD', to: '65/100/180 AD' },
          { target: 'Malphite', kind: 'buff', what: 'Shield', from: '735/885/2000 AP', to: '750/925/2000 AP' },
          { target: 'Malphite', kind: 'buff', what: 'Spell damage', from: '40/60/2000 AP', to: '100/150/2000 AP' },
          { target: 'Nidalee', kind: 'buff', what: 'Heal (AD form)', from: '300/450/2000 AP', to: '325/550/2000 AP' },
          { target: 'Nidalee', kind: 'buff', what: 'Third cast bonus damage (AD form)', from: '125%', to: '140%' },
          { target: 'Nidalee', kind: 'buff', what: 'Empowered attack damage (AP form)', from: '185/275/2000 AP', to: '195/295/2000 AP' },
          { target: 'Nidalee', kind: 'buff', what: 'Third attack damage (AP form)', from: '330/500/3000 AP', to: '350/525/3000 AP' },
          { target: 'Sentinel', kind: 'buff', what: 'Shield, as a share of Health', from: '10%', to: '12%' },
        ],
      },
      {
        title: 'Augments',
        type: 'augment',
        changes: [
          { target: 'Clockwork Accelerator', kind: 'buff', what: 'Attack speed per proc', from: '10%', to: '12%' },
          { target: 'Embiggen', kind: 'nerf', what: 'Bonus Pixie AD and AP', from: '50%', to: '35%' },
          { target: 'Plot Armor', kind: 'buff', what: 'Base Armor and Magic Resist', from: '8', to: '10' },
          { target: 'Shopping Spree', kind: 'buff', what: 'Gold granted at first', from: '6', to: '7' },
          { target: 'Unrivaled', kind: 'buff', what: 'Rengar heal share', from: '25%', to: '50%' },
          { target: 'Unrivaled', kind: 'buff', what: 'Kha’Zix mana share', from: '50%', to: '70%' },
        ],
      },
      {
        title: 'Wisps',
        type: 'other',
        changes: [
          { target: 'Curio Cart', kind: 'nerf', what: 'Emblem cost', from: '15 gold', to: '17 gold' },
          { target: 'Middle Path', kind: 'nerf', what: 'Cost', from: '4 gold', to: '5 gold' },
          { target: 'Middle Path', kind: 'nerf', what: 'Upgrade cost', from: '3 gold', to: '4 gold' },
        ],
      },
      {
        title: 'Bug fixes',
        type: 'other',
        changes: [
          { target: 'Bug fix', kind: 'fix', what: 'Blighting Jewel no longer grants more AP than intended.' },
          { target: 'Bug fix', kind: 'fix', what: 'Calculated Loss grants its gold at the start of the next planning phase.' },
          { target: 'Bug fix', kind: 'fix', what: 'Slightly Magic Roll grants its Health and size.' },
          { target: 'Bug fix', kind: 'fix', what: 'Cooking Pot is excluded from Coronation and Spreading Roots, and Flexible and U.R.F. no longer come together.' },
          { target: 'Bug fix', kind: 'fix', what: 'Gambler’s Blade no longer drops gold on PvE rounds, and Hard Commit no longer grants ineligible Emblems.' },
          { target: 'Bug fix', kind: 'fix', what: 'Moonrise and Solar Gift upgrades no longer show in the shop while Blossom is inactive.' },
          { target: 'Bug fix', kind: 'fix', what: 'Clear Mind and Cluttered Mind no longer grant XP by mistake; Nesting Anvils pays out with a full bench.' },
          { target: 'Bug fix', kind: 'fix', what: 'Streamer Mode is back, and in-game chat shows more lines in a lighter window.' },
        ],
      },
      {
        title: 'Mid-patch fixes (November 6 and after)',
        type: 'other',
        changes: [
          { target: 'Mobile', kind: 'fix', what: 'Switching apps for up to two minutes no longer disconnects you, and pass rewards can be redeemed.' },
          { target: 'Augments', kind: 'fix', what: 'Augments that showed a 0 in their values display them correctly.' },
          { target: 'Client', kind: 'fix', what: 'The client comes to the front when a Ready Check pops, and matchmaking no longer fails with the League client open.' },
          { target: 'Settings', kind: 'fix', what: 'PC resolution settings work outside windowed mode; new phones and tablets no longer start on low settings.' },
        ],
      },
    ],
    source: { label: 'Official 18.6 patch notes', url: PATCH_18_6_URL },
  },
  {
    id: '18-5c',
    label: '18.5c',
    title: 'Kha’Zix and Brambleback cut, Hand of Justice drains less',
    date: '2026-10-27',
    kind: 'mid-patch',
    summary:
      'A second mid-patch update to 18.5. Riot says two comps rose above the rest in the patch’s first week: Brambleback with 7 Riftbeast tore through tanks, and Kha’Zix kept finding unbeatable set-ups past every nerf. Both come down, and so does Hand of Justice, which both carry and which had outperformed other melee-carry items since its Omnivamp buffs earlier in the set.',
    groups: [
      {
        title: 'Champions',
        type: 'unit',
        changes: [
          { target: 'Kha’Zix', kind: 'nerf', what: 'Base damage', from: '250/345/500 AP', to: '230/310/450 AP' },
          { target: 'Kha’Zix', kind: 'nerf', what: 'Isolated damage', from: '280/390/590 AP', to: '250/350/530 AP' },
          { target: 'Brambleback', kind: 'nerf', what: 'Armor ignore', from: '25% + 25% AP', to: '30% + 10% AP', note: 'More of it is flat and far less scales with Ability Power: a small buff with no AP, a nerf for AP-itemized Brambleback.' },
        ],
      },
      {
        title: 'Items',
        type: 'item',
        changes: [
          { target: 'Hand of Justice', kind: 'nerf', what: 'Omnivamp', from: '15%', to: '12%' },
          { target: 'Radiant Hand of Justice', kind: 'nerf', what: 'Omnivamp', from: '30%', to: '25%' },
        ],
      },
    ],
    source: { label: 'Official 18.5 patch notes (mid-patch update)', url: PATCH_18_5_URL },
  },
  {
    id: '18-5b',
    label: '18.5b',
    title: 'Brambleback’s heal partly reverted and Wisp costs evened out',
    date: '2026-10-22',
    kind: 'mid-patch',
    summary:
      'A B-patch the day after 18.5. It walks back part of Brambleback’s heal buff, evens out the costs of six Wisps that could show up when you could not afford them (Riot says none of them were overperforming), puts the Elderwood Emblem’s 18.4 nerf back and fixes three more bugs.',
    groups: [
      {
        title: 'Champions',
        type: 'unit',
        changes: [
          { target: 'Brambleback', kind: 'revert', what: 'Healing on-hit', from: '5%', to: '4%', note: 'Partly reverts the 18.5 buff. The Armor ignore buff stays.' },
        ],
      },
      {
        title: 'Items',
        type: 'item',
        changes: [
          { target: 'Elderwood Emblem', kind: 'fix', what: 'Stats corrected: its 18.4 nerf had been temporarily reverted', note: 'In effect the 18.4 nerf is back.' },
        ],
      },
      {
        title: 'Wisps',
        type: 'other',
        changes: [
          { target: 'Die Roll', kind: 'buff', what: 'Upgrade cost', from: '3 gold', to: '2 gold' },
          { target: 'Downpour', kind: 'buff', what: 'Upgrade cost', from: '3 gold', to: '2 gold' },
          { target: 'Hero’s Entrance', kind: 'buff', what: 'Upgraded cost', from: '4 gold', to: '2 gold' },
          { target: 'Hireling', kind: 'nerf', what: 'Base cost', from: '2 gold', to: '5 gold' },
          { target: 'Knick-Knack Bag', kind: 'buff', what: 'Upgrade cost', from: '2 gold', to: '1 gold' },
          { target: 'Moonlight Ritual', kind: 'nerf', what: 'Base cost', from: '2 gold', to: '3 gold' },
        ],
      },
      {
        title: 'Bug fixes',
        type: 'other',
        changes: [
          { target: 'Bug fix', kind: 'fix', what: 'Luxury Subscription correctly grants 2-star 1-cost champions.' },
          { target: 'Bug fix', kind: 'fix', what: 'U.R.F. and Spreading Roots are now properly excluded.' },
          { target: 'Bug fix', kind: 'fix', what: 'Abandon Ship’s Blossom upgrade properly costs 2 gold.' },
        ],
      },
    ],
    source: { label: 'Official 18.5 patch notes (mid-patch update)', url: PATCH_18_5_URL },
  },
  {
    id: '18-5',
    label: '18.5',
    title: 'Dominant traits trimmed and buffs for underperforming champions',
    date: '2026-10-21',
    kind: 'patch',
    summary:
      'A smaller follow-up to 18.4. Blackthorn, Elderwood 9, Flora Fatalis, Rapidfire and Riftbeast 7 come down while Fae gets stronger; a round of buffs goes to underperforming champions, with Azir and Kha’Zix trimmed; Radiant Adaptive Helm and Radiant Blue Buff are toned down, many economy augments are retuned and Wisp filtering gets less precise. Choncc or Treat, a Halloween take on Choncc’s Treasure, runs until November 17.',
    groups: [
      {
        title: 'Systems',
        type: 'other',
        changes: [
          { target: 'Augment offers', kind: 'change', what: 'Augments that specifically benefit AD or AP comps are less likely to appear if you are playing into the other line' },
          { target: 'Wisp filters', kind: 'change', what: 'Wisps that filter by the number of itemized champions now count benched champions too' },
          { target: 'Wisp filters', kind: 'change', what: 'Wisps that filter by role now snapshot your last combat instead of your current board' },
          { target: 'Choncc or Treat', kind: 'new', what: 'A Halloween version of Choncc’s Treasure, live until November 17' },
          { target: 'Cosmetics', kind: 'new', what: '52 cosmetics re-added', note: '1 Prestige Chibi, 11 Mythic Chibis, 3 Mythic and 2 base Unbound, 19 Little Legends, 1 Legendary and 9 Mythic Booms, 6 Legendary Portals. Nine have known visual bugs.' },
        ],
      },
      {
        title: 'Traits',
        type: 'trait',
        changes: [
          { target: 'Blackthorn', kind: 'nerf', what: '6-piece enhanced bonus', from: '60%', to: '50%' },
          { target: 'Blackthorn', kind: 'nerf', what: 'Base AP sacrifice', from: '12% Damage Amp + 2 Mana Regen', to: '10% Damage Amp + 2 Mana Regen' },
          { target: 'Elderwood', kind: 'nerf', what: 'Summon bonus health at 9', from: '140%', to: '125%' },
          { target: 'Fae', kind: 'buff', what: 'Heal at 2/4', from: '2.5/4%', to: '3/5%' },
          { target: 'Fae', kind: 'buff', what: '4th Pixie threshold', from: '30,000', to: '25,000' },
          { target: 'Fae', kind: 'buff', what: '5th Pixie threshold', from: '70,000', to: '60,000' },
          { target: 'Fae', kind: 'buff', what: '6th Pixie threshold', from: '110,000', to: '100,000' },
          { target: 'Flora Fatalis', kind: 'nerf', what: 'Max Health healing', from: '8%', to: '7%' },
          { target: 'Rapidfire', kind: 'nerf', what: 'Attack Speed per attack', from: '3/5/8/12%', to: '3/5/7/10%' },
          { target: 'Riftbeast', kind: 'nerf', what: 'AD/AP at 7', from: '6%', to: '5%' },
        ],
      },
      {
        title: 'Tier 2 champions',
        type: 'unit',
        changes: [
          { target: 'Caitlyn', kind: 'buff', what: 'Empowered attack damage', from: '190/285/470 AD', to: '200/300/490 AD' },
        ],
      },
      {
        title: 'Tier 3 champions',
        type: 'unit',
        changes: [
          { target: 'Azir', kind: 'nerf', what: 'Ability damage', from: '46/69/110 AP', to: '43/65/105 AP' },
          { target: 'Kha’Zix', kind: 'nerf', what: 'Damage when not isolated', from: '255/360/515 AP', to: '250/345/500 AP', note: 'Cut again in 18.5c.' },
          { target: 'Kha’Zix', kind: 'nerf', what: 'Isolated damage', from: '285/410/605 AP', to: '280/390/590 AP', note: 'Cut again in 18.5c.' },
          { target: 'Mama Beak', kind: 'buff', what: 'Mana lock now ends when the Tiny Beaks start to despawn rather than when they finish', note: 'About 1 second less mana lock: a small buff overall.' },
          { target: 'Mama Beak', kind: 'nerf', what: 'Ability attack damage', from: '22/33/52 AD', to: '20/30/50 AD' },
          { target: 'Master Yi', kind: 'buff', what: 'Starting Attack Damage (AD form)', from: '60', to: '63' },
          { target: 'Master Yi', kind: 'buff', what: 'Ability damage (AP form)', from: '125/190/285 AP', to: '135/200/320 AP' },
          { target: 'Tristana', kind: 'buff', what: 'Mana', from: '0/60', to: '0/50' },
          { target: 'Tristana', kind: 'buff', what: 'Ability damage per attack', from: '10/15/25 AD', to: '12/18/28 AD' },
        ],
      },
      {
        title: 'Tier 4 champions',
        type: 'unit',
        changes: [
          { target: 'Brambleback', kind: 'buff', what: 'Alpha Mark heal', from: '4%', to: '5%', note: 'Partly reverted in 18.5b.' },
          { target: 'Brambleback', kind: 'buff', what: 'Armor ignore', from: '20% + 25% AP', to: '25% + 25% AP', note: 'Changed again in 18.5c: 30% + 10% AP.' },
          { target: 'Malphite', kind: 'buff', what: 'Shield', from: '700/850 AP', to: '735/885 AP' },
          { target: 'Morgana', kind: 'buff', what: 'Initial curse damage', from: '60/90 AP', to: '70/105 AP' },
          { target: 'Morgana', kind: 'buff', what: 'Curse bonus damage', from: '22/33 AP', to: '25/38 AP' },
          { target: 'Sentinel', kind: 'nerf', what: 'Stun duration', from: '1s', to: '0.5s', note: 'Riot calls the change a slight nerf overall.' },
          { target: 'Sentinel', kind: 'buff', what: 'Shield', from: '350/450 AP', to: '375/475 AP' },
          { target: 'Sett', kind: 'buff', what: 'Heal', from: '225/275 AP', to: '250/300 AP' },
          { target: 'Sivir', kind: 'buff', what: 'Ability damage', from: '200/300 AD', to: '220/330 AD' },
          { target: 'Sivir', kind: 'nerf', what: 'Bounce damage', from: '20% of initial', to: '18% of initial' },
          { target: 'Soraka', kind: 'buff', what: 'Initial star damage', from: '225/335 AP', to: '235/355 AP' },
          { target: 'Soraka', kind: 'buff', what: 'Additional star damage', from: '100/150 AP', to: '110/165 AP' },
        ],
      },
      {
        title: 'Tier 5 champions',
        type: 'unit',
        changes: [
          { target: 'Alune', kind: 'buff', what: 'Moonshard damage', from: '55/83 AP', to: '58/88 AP' },
          { target: 'Alune', kind: 'buff', what: 'Attack Speed', from: '0.8', to: '0.85' },
          { target: 'Alune', kind: 'nerf', what: 'Attuned Durability', from: '7%', to: '5%' },
          { target: 'Ashe', kind: 'buff', what: 'Damage over time', from: '9/14 AD', to: '11/16 AD' },
          { target: 'Taric', kind: 'buff', what: 'Resists', from: '65', to: '70' },
          { target: 'Taric', kind: 'buff', what: 'Damage of his two empowered attacks', from: '100/150 AP', to: '130/200 AP' },
        ],
      },
      {
        title: 'Items',
        type: 'item',
        changes: [
          { target: 'Radiant Adaptive Helm', kind: 'nerf', what: 'Mana Regen', from: '7', to: '6' },
          { target: 'Radiant Adaptive Helm', kind: 'nerf', what: 'AD/AP for holders that are not Tanks or Fighters', from: '40', to: '35' },
          { target: 'Radiant Blue Buff', kind: 'nerf', what: 'Base AD/AP', from: '30%', to: '25%' },
        ],
      },
      {
        title: 'Augments',
        type: 'augment',
        changes: [
          { target: 'Bronze For Life II', kind: 'nerf', what: 'Resists per trait', from: '3%', to: '2.5%' },
          { target: 'Build-A-Bud', kind: 'buff', what: 'Gold granted', from: '6', to: '9' },
          { target: 'Challenger’s Grace', kind: 'buff', what: 'Attack Speed', from: '25%', to: '30%' },
          { target: 'Cooking Pot', kind: 'change', what: 'Now excluded from Coronation, Spreading Roots+ and The Trait Tree+' },
          { target: 'Cooking Pot', kind: 'buff', what: 'HP per emblem', from: '60', to: '70' },
          { target: 'Consuming Flora', kind: 'buff', what: 'Bonus effectiveness', from: '50%', to: '70%' },
          { target: 'Cry Me a River', kind: 'nerf', what: 'Mana Regen bonus', from: '4', to: '3' },
          { target: 'Dark Ritual', kind: 'nerf', what: 'AP granted', from: '7/12/33/50/100/175/300/400', to: '5/10/28/45/85/175/300/400' },
          { target: 'Electrocharge II', kind: 'fix', what: 'Now deals the proper damage' },
          { target: 'Embiggen', kind: 'buff', what: 'Base AD/AP bonus', from: '10%', to: '18%' },
          { target: 'Expected Unexpectedness', kind: 'nerf', what: 'Stage 3 gold granted', from: '18', to: '15' },
          { target: 'Expected Unexpectedness', kind: 'nerf', what: 'Stage 4 gold granted', from: '20', to: '18' },
          { target: 'Expected Unexpectedness', kind: 'nerf', what: 'Stage 4 5-costs granted', from: '3', to: '2' },
          { target: 'Expected Unexpectedness', kind: 'buff', what: 'The 5-cost roll reward now also grants 3 gold' },
          { target: 'Flowing Tears', kind: 'nerf', what: 'Mana threshold for the cashout', from: '6,500', to: '7,000' },
          { target: 'Heart of Steel', kind: 'disabled', what: 'Disabled again because of a bug' },
          { target: 'Investment Strategy I', kind: 'nerf', what: 'Initial gold', from: '6', to: '3' },
          { target: 'Investment Strategy II', kind: 'nerf', what: 'Initial gold', from: '10', to: '6' },
          { target: 'Item Extraction', kind: 'change', what: 'No longer grants a Veigar' },
          { target: 'Malicious Monetization', kind: 'buff', what: 'Initial gold granted', from: '4', to: '6' },
          { target: 'Nesting Anvils', kind: 'buff', what: 'Gold granted', from: '4', to: '6' },
          { target: 'Omega Riftbeast', kind: 'nerf', what: 'Bonus HP', from: '10%', to: '8%' },
          { target: 'Omega Riftbeast', kind: 'nerf', what: 'Bonus Attack Speed', from: '10%', to: '8%' },
          { target: 'Pandora’s Bench', kind: 'nerf', what: 'Gold granted', from: '4', to: '1' },
          { target: 'Pandora’s Items II', kind: 'nerf', what: 'Gold granted', from: '4', to: '1' },
          { target: 'Pandora’s Items II+', kind: 'new', what: 'Appears on 3-2 and grants 4 gold' },
          { target: 'Pandora’s Items II++', kind: 'new', what: 'Appears on 4-2 and grants 6 gold' },
          { target: 'Pandora’s Items', kind: 'change', what: 'The Pandora’s Items augments now exclude each other' },
          { target: 'Patience is a Virtue', kind: 'buff', what: 'Initial rerolls', from: '4', to: '5' },
          { target: 'Prismatic Destiny', kind: 'nerf', what: 'Gold granted', from: '4', to: '2' },
          { target: 'Promised Protection', kind: 'nerf', what: 'HP granted', from: '200', to: '175' },
          { target: 'Seraphim’s Staff', kind: 'change', what: 'AP threshold', from: '90%', to: '110%' },
          { target: 'U.R.F.', kind: 'change', what: 'Now excluded from Coronation, Spreading Roots, Spreading Roots+, The Trait Tree and The Trait Tree+' },
          { target: 'We Stick Together', kind: 'fix', what: 'Its tailoring changes from 18.3 now apply correctly', note: 'Its tooltip was also clarified.' },
        ],
      },
      {
        title: 'Wisps',
        type: 'other',
        changes: [
          { target: 'Abandon Ship', kind: 'nerf', what: 'Cost', from: '0 gold', to: '2 gold' },
          { target: 'Beggar’s Wisp', kind: 'nerf', what: 'Gold', from: '3/5', to: '2/3' },
          { target: 'Blood and Iron', kind: 'fix', what: 'Cost (it was 3 gold by mistake)', from: '3 gold', to: '4 gold' },
          { target: 'Hand of Baron', kind: 'buff', what: 'Cost', from: '6 gold', to: '4 gold' },
          { target: 'Hand of Baron', kind: 'nerf', what: 'Stats', from: '33/55 HP + 3/5% all stats', to: '22/33 HP + 2/3% all stats', note: 'All stats: Resists, AD, AP, Attack Speed, Omnivamp, Durability and Damage Amp.' },
          { target: 'Hand of Baron', kind: 'nerf', what: 'Critical Strike Chance', from: '10/15%', to: '6/8%' },
          { target: 'Heroic Sacrifice', kind: 'nerf', what: 'Bonus Health', from: '1200/1500', to: '1000/1250' },
          { target: 'Life Debt', kind: 'fix', what: 'Its missing-Health requirement now works' },
          { target: 'Returning Friend', kind: 'change', what: 'Now also offered in Stage 3' },
          { target: 'Grove Armor', kind: 'change', what: 'Now also offered in Stage 3' },
        ],
      },
      {
        title: 'Bug fixes',
        type: 'other',
        changes: [
          { target: 'Bug fix', kind: 'fix', what: 'A broad code clean-up should mean fewer server crashes overall.' },
          { target: 'Bug fix', kind: 'fix', what: 'Chat no longer sends on its own once a message reaches a certain length.' },
          { target: 'Bug fix', kind: 'fix', what: 'Taric’s passive no longer fails on Ghost teams, in his first combat after an automatic pairing, or sometimes when he is auto-assigned.' },
          { target: 'Bug fix', kind: 'fix', what: 'Double Up partners can no longer end up with different placements.' },
          { target: 'Bug fix', kind: 'fix', what: 'Cooking Pot grants its HP correctly when its holder has uncraftable emblems.' },
          { target: 'Bug fix', kind: 'fix', what: 'The “It’s Me, Baby” hex lines up with the rest of the hex grid.' },
          { target: 'Bug fix', kind: 'fix', what: 'Typos fixed in the Health Potion and Potted Lifebloom Wisp descriptions.' },
          { target: 'Bug fix', kind: 'fix', what: 'Buying the Starting Town Wisp with Double Trouble active no longer grants an invisible unit.' },
          { target: 'Bug fix', kind: 'fix', what: 'Spatulas and Frying Pans now drop in Tocker’s Trials.' },
          { target: 'Bug fix', kind: 'fix', what: 'Recombobulator no longer reapplies at the start of combat on Ghost army boards.' },
          { target: 'Bug fix', kind: 'fix', what: 'The Feeling Lucky coin no longer clips through arenas.' },
          { target: 'Bug fix', kind: 'fix', what: 'The Team Planner works after saving a team and closes during a finisher.' },
          { target: 'Bug fix', kind: 'fix', what: 'Trait icons no longer flash a placeholder (Set 10’s Pentakill).' },
          { target: 'Bug fix', kind: 'fix', what: 'Three Forbidden Idols no longer lower a champion’s max Health.' },
          { target: 'Bug fix', kind: 'fix', what: 'Forge-A-Friend’s 3-star now arrives whole instead of as separate copies.' },
          { target: 'Bug fix', kind: 'fix', what: 'Arena features can be used while scouting.' },
          { target: 'Bug fix', kind: 'fix', what: 'The Field Champion and Return to Bench hotkeys work again.' },
          { target: 'Bug fix', kind: 'fix', what: 'The Top 4 ceremony plays reliably.' },
          { target: 'Bug fix', kind: 'fix', what: 'A disconnect-and-reconnect problem after accepting a game is fixed.' },
          { target: 'Bug fix', kind: 'fix', what: 'Item icons no longer sometimes sit out of line with their champion.' },
          { target: 'Bug fix', kind: 'fix', what: 'Visual fixes for about 20 cosmetics: Chibis, Unbounds, arenas and Booms.' },
        ],
      },
    ],
    source: { label: 'Official 18.5 patch notes', url: PATCH_18_5_URL },
  },
  {
    id: '18-4b',
    label: '18.4b',
    title: 'Heart of Steel pulled, three arenas off and a round of low-cost buffs',
    date: '2026-10-07',
    kind: 'mid-patch',
    summary:
      'A same-day B-patch, PC first with mobile to follow. It temporarily switches off Heart of Steel and three arenas, limits Coven Acolyte and Dark Ritual to one per lobby between them and Chosen of the Sun to one, buffs seven champions and retunes ten Augments and eight Wisps, including new costs for Search Party and Three Me.',
    groups: [
      {
        title: 'Temporarily disabled',
        type: 'augment',
        changes: [
          { target: 'Heart of Steel', kind: 'disabled', what: 'Augment disabled', note: 'Temporarily off to address a bug.' },
        ],
      },
      {
        title: 'Systems',
        type: 'other',
        changes: [
          { target: 'Choncc’s Splash Party', kind: 'disabled', what: 'Arena temporarily disabled to support performance' },
          { target: 'Night Versus Dawn', kind: 'disabled', what: 'Arena temporarily disabled to support performance' },
          { target: 'Bridge of Progress', kind: 'disabled', what: 'Arena temporarily disabled to support performance' },
          { target: 'Bug fix', kind: 'fix', what: 'Some champion abilities could disappear before dealing damage.' },
        ],
      },
      {
        title: 'Champions',
        type: 'unit',
        changes: [
          { target: 'Camille', kind: 'buff', what: 'Ability damage', from: '150/225/375 AD', to: '150/225/400 AD' },
          { target: 'Varus', kind: 'buff', what: 'Mana', from: '30/120', to: '20/110' },
          { target: 'Alistar', kind: 'buff', what: 'Heal', from: '200/260/320 AP', to: '230/300/400 AP' },
          { target: 'Alistar', kind: 'buff', what: 'Spell damage', from: '100/150/225 AP', to: '180/270/420 AP' },
          { target: 'Gromp', kind: 'buff', what: 'Splash damage (AP form)', from: '160/240/375 AP', to: '180/270/435 AP' },
          { target: 'Gromp', kind: 'buff', what: 'Base AD (AD form)', from: '45', to: '50' },
          { target: 'Gromp', kind: 'buff', what: 'Attack Speed (AD form)', from: '0.70', to: '0.75' },
          { target: 'Murkwolf', kind: 'buff', what: 'Empowered attack damage', from: '60/90/135 AD', to: '65/100/160 AD' },
          { target: 'Warwick', kind: 'buff', what: 'Spell damage', from: '215/325/500 AD', to: '230/345/535 AD' },
          { target: 'Warwick', kind: 'buff', what: 'Spell healing', from: '20%', to: '25%' },
          { target: 'Mama Beak', kind: 'buff', what: 'Base AD', from: '55', to: '60' },
          { target: 'Nidalee', kind: 'fix', what: 'Armor Penetration matches its tooltip, as per the 18.3 fix' },
        ],
      },
      {
        title: 'Wisps',
        type: 'other',
        changes: [
          { target: 'Abandon Ship', kind: 'change', what: 'Only appears in the first 2 seconds of the Planning Phase' },
          { target: 'Stat Booster Wisps', kind: 'nerf', what: 'Armor and Magic Resist', from: '10', to: '8' },
          { target: 'Stat Booster Wisps', kind: 'nerf', what: 'Attack Speed', from: '8%', to: '6%' },
          { target: 'Combust', kind: 'buff', what: 'Explosion damage', from: '12%', to: '15%' },
          { target: 'Healing Pool', kind: 'change', what: 'Requires at least 10 missing Health to appear' },
          { target: 'Mana-Rich Soil', kind: 'nerf', what: 'Mana reduction', from: '25/18%', to: '20/15%' },
          { target: 'Search Party', kind: 'buff', what: 'Cost', from: '3/1 gold', to: '1/0 gold' },
          { target: 'Thingamajig Wisps', kind: 'change', what: 'Less likely to grant Mana Regen Boosters' },
          { target: 'Three Me', kind: 'nerf', what: 'Cost', from: '9 gold', to: '10 gold' },
        ],
      },
      {
        title: 'Augments',
        type: 'augment',
        changes: [
          { target: 'Challenger’s Grace', kind: 'buff', what: 'Buff duration', from: '3s', to: '4s' },
          { target: 'Early Learnings', kind: 'nerf', what: 'Baseline AD/AP', from: '5%', to: '3%' },
          { target: 'Electrocharge I', kind: 'nerf', what: 'Damage by stage', from: '30/50/70/90', to: '25/40/60/80' },
          { target: 'Future Focused', kind: 'nerf', what: 'Gold', from: '8', to: '5' },
          { target: 'Giant and Mighty', kind: 'buff', what: 'Health', from: '200', to: '225' },
          { target: 'Group Hug I', kind: 'buff', what: 'Resists', from: '6', to: '7' },
          { target: 'Group Hug II', kind: 'buff', what: 'Resists', from: '9', to: '10' },
          { target: 'Heroic Grab Bag', kind: 'buff', what: 'Initial gold', from: '4', to: '6' },
          { target: 'Hold the Line', kind: 'buff', what: 'AD', from: '9%', to: '11%' },
          { target: 'Hold the Line', kind: 'buff', what: 'AP', from: '10%', to: '11%' },
          { target: 'Spirit of Redemption', kind: 'buff', what: 'Heal', from: '7.5%', to: '9%' },
        ],
      },
      {
        title: 'Augment fixes',
        type: 'augment',
        changes: [
          { target: 'Weight The Worth', kind: 'fix', what: 'No longer spawns copies of the Golden Egg.' },
          { target: 'Min-Max', kind: 'fix', what: 'No longer missing the Golden Magnetic Remover.' },
          { target: 'Coven Acolyte', kind: 'fix', what: 'Now correctly limited to 1 per lobby, shared with Dark Ritual.' },
          { target: 'Dark Ritual', kind: 'fix', what: 'Now correctly limited to 1 per lobby, shared with Coven Acolyte.' },
          { target: 'Chosen of the Sun', kind: 'fix', what: 'Now correctly limited to 1 per lobby.' },
        ],
      },
    ],
    source: { label: 'Official 18.4 patch notes (mid-patch update)', url: PATCH_18_4_URL },
  },
  {
    id: '18-4',
    label: '18.4',
    title: 'Four new Wisps, trait tuning and a wave of champion changes',
    date: '2026-10-07',
    kind: 'patch',
    summary:
      'Shorter combat phases, a trait pass (Blossom, Eclipse, Lunar, Riftbeast and Sprykin stronger; Executioner, Fae, Juggernaut and Coven trimmed), changes to 24 champions across all five tiers, Ashe and Draven refunding mana on a miss, Spirit Visage buffed and four new Wisps. Dark Ritual, Construct-A-Companion and Forge-A-Friend are back.',
    groups: [
      {
        title: 'Systems',
        type: 'other',
        changes: [
          { target: 'Combat phases', kind: 'change', what: 'Combat Arrival and Combat Departure phases', to: '1 second shorter each' },
          { target: 'Polymorph Wisps', kind: 'change', what: 'Only offered within the first 2 seconds of the Planning Phase' },
          { target: 'Wisps at low health', kind: 'change', what: 'No longer offered below 20 HP', note: 'All stat consumables, Golden Goose, Major Gambit and Barter.' },
        ],
      },
      {
        title: 'Traits',
        type: 'trait',
        changes: [
          { target: 'Blossom', kind: 'buff', what: 'AD/AP at 7 and 9', from: '45/50%', to: '50/55%' },
          { target: 'Coven', kind: 'nerf', what: '130 Cashout: 2 Components', from: '2x Components', to: '1x Component + 6 gold' },
          { target: 'Coven', kind: 'change', what: '130 Cashout: Elise and Cassiopeia', from: '1x Component + 2 Elise + 1 Cassio', to: '1x Component + 2* Elise' },
          { target: 'Coven', kind: 'change', what: '130 Cashout: random item', from: '1x Random Item', to: '1x Component + 2* Camille + 3g' },
          { target: 'Coven', kind: 'change', what: '130 Cashout: Caitlyn', from: '2 Caitlyn + 1x Component + 3g', to: '2 Caitlyn + 1x Component' },
          { target: 'Eclipse', kind: 'buff', what: 'Initial delay before execution', from: '10s', to: '8s' },
          { target: 'Elderwood', kind: 'nerf', what: 'Deepwood Protector mana at 7', from: '20/70', to: '20/60' },
          { target: 'Elderwood', kind: 'buff', what: 'Deepwood Protector resists at 7', from: '65', to: '70' },
          { target: 'Elderwood', kind: 'nerf', what: 'Health multiplier for Elderwood Plants starting up at 9', from: '155%', to: '140%' },
          { target: 'Executioner', kind: 'nerf', what: 'Bleed damage at 3/4', from: '30/40%', to: '25/35%' },
          { target: 'Fae', kind: 'nerf', what: 'AD/AP per Pixie', from: '5/8%', to: '4.5/7%' },
          { target: 'Juggernaut', kind: 'nerf', what: 'Durability', from: '20/33/45%', to: '20/30/42%' },
          { target: 'Lunar', kind: 'buff', what: 'Ability Power', from: '7/10/14/18%', to: '7/12/16/20%' },
          { target: 'Riftbeast', kind: 'buff', what: 'AD/AP/AS every 5 seconds at 7', from: '5%', to: '6%' },
          { target: 'Sprykin', kind: 'buff', what: 'Stats at 7', from: '45% HP + 45% AS', to: '55% HP + 55% AS' },
        ],
      },
      {
        title: 'Tier 1 champions',
        type: 'unit',
        changes: [
          { target: 'Camille', kind: 'buff', what: 'Damage', from: '150/225/375/640 AD', to: '150/225/400/665 AD' },
          { target: 'Kobuko', kind: 'buff', what: 'Heal', from: '265/315/460/575 AP', to: '285/335/480/595 AP' },
          { target: 'Rakan', kind: 'buff', what: 'Shield', from: '270/320/415/490', to: '290/340/435/510' },
          { target: 'Xayah', kind: 'buff', what: 'Ability damage', from: '68/102/155/165', to: '73/108/165/175' },
          { target: 'Varus', kind: 'buff', what: 'Attack Speed', from: '0.70', to: '0.75' },
          { target: 'Veigar', kind: 'nerf', what: 'Ability damage', from: '200/300/450/765', to: '190/285/430/725' },
          { target: 'Veigar', kind: 'nerf', what: 'Low-health ability damage', from: '300/450/675/1015', to: '285/430/640/1000' },
        ],
      },
      {
        title: 'Tier 2 champions',
        type: 'unit',
        changes: [
          { target: 'Gromp', kind: 'nerf', what: 'Mana (AD form)', from: '20/80', to: '0/70' },
          { target: 'Gromp', kind: 'buff', what: 'Splash damage (AP form)', from: '160/240/360/610 AP', to: '160/240/375/625 AP' },
          { target: 'Kayle', kind: 'buff', what: 'Ability damage', from: '62/92/105/115', to: '65/97/110/115' },
          { target: 'Shen', kind: 'buff', what: 'Shield', from: '350/430/550/700', to: '375/450/575/725' },
          { target: 'Shen', kind: 'buff', what: 'Ally shield', from: '200/275/375/475', to: '225/300/400/500' },
          { target: 'Teemo', kind: 'buff', what: 'AoE damage', from: '55/82/130/215', to: '55/82/155/240' },
        ],
      },
      {
        title: 'Tier 3 champions',
        type: 'unit',
        changes: [
          { target: 'Hecarim', kind: 'change', what: 'Mana', from: '30/110', to: '50/110' },
          { target: 'Mama Beak', kind: 'buff', what: 'Ability damage', from: '22/30/48 AD', to: '22/30/52 AD' },
          { target: 'Rammus', kind: 'nerf', what: 'Shield', from: '400/550/725 AP', to: '400/550/700 AP' },
          { target: 'Rengar', kind: 'buff', what: 'Ability damage', from: '255/385/615 AD', to: '255/385/650 AD' },
          { target: 'Tristana', kind: 'buff', what: 'Ability damage', from: '160/240/385 AD', to: '175/265/420 AD' },
        ],
      },
      {
        title: 'Tier 4 champions',
        type: 'unit',
        changes: [
          { target: 'Brambleback', kind: 'buff', what: 'Ability bonus AD', from: '80% AD', to: '100% AD' },
          { target: 'Brambleback', kind: 'nerf', what: 'Leap damage', from: '155/235 AD', to: '135/205 AD' },
          { target: 'Ezreal', kind: 'buff', what: 'Small cast damage', from: '250/375 AD', to: '270/405 AD' },
          { target: 'Nidalee', kind: 'buff', what: 'Small spear damage (AP form)', from: '170/255 AP', to: '185/275 AP' },
          { target: 'Nidalee', kind: 'nerf', what: 'Ability damage (AD form)', from: '210/315 AD', to: '200/300 AD' },
          { target: 'Sivir', kind: 'buff', what: 'Ability damage', from: '190/285 AD', to: '200/300 AD' },
        ],
      },
      {
        title: 'Tier 5 champions',
        type: 'unit',
        changes: [
          { target: 'Ashe', kind: 'buff', what: 'Now refunds 70% of her mana if the arrow hits 0 enemies' },
          { target: 'Ashe', kind: 'nerf', what: 'Starting mana', from: '20', to: '0', note: 'Her maximum stays at 80.' },
          { target: 'Ashe', kind: 'nerf', what: 'Percent health damage', from: '2/3%', to: '1.5%' },
          { target: 'Draven', kind: 'buff', what: 'Now refunds 50% of his mana if the axes hit 0 enemies' },
          { target: 'Draven', kind: 'buff', what: 'Bleed damage', from: '140/210 AD', to: '150/225 AD' },
          { target: 'Ivern', kind: 'nerf', what: 'Greenfather Hexes damage amp', from: '8/12%', to: '6/10%' },
          { target: 'Ivern', kind: 'nerf', what: 'Greenfather Hexes bonus % HP', from: '8/12%', to: '6/10%' },
          { target: 'Ivern', kind: 'buff', what: 'Greenfather Hexes resists', from: '8/12', to: '10/14' },
          { target: 'Kennen', kind: 'nerf', what: 'Shield', from: '250/350 AP', to: '230/300 AP' },
          { target: 'Lux', kind: 'change', what: 'Solar bonus now reads: deal 15% bonus damage, plus an additional 12% for each unique 3-star champion fielded' },
        ],
      },
      {
        title: 'Items',
        type: 'item',
        changes: [
          { target: 'Crownguard', kind: 'nerf', what: 'Bonus Ability Power when the shield expires', from: '25', to: '20' },
          { target: 'Spirit Visage', kind: 'buff', what: 'Durability', from: '8%', to: '10%' },
          { target: 'Radiant Spirit Visage', kind: 'buff', what: 'Durability', from: '15%', to: '18%' },
          { target: 'Elderwood Emblem', kind: 'nerf', what: 'Resists', from: '35', to: '25' },
        ],
      },
      {
        title: 'Augments',
        type: 'augment',
        changes: [
          { target: 'Construct-A-Companion', kind: 'new', what: 'Re-enabled' },
          { target: 'Dark Ritual', kind: 'new', what: 'Re-enabled' },
          { target: 'Forge-A-Friend', kind: 'new', what: 'Re-enabled' },
          { target: 'Dark Ritual', kind: 'nerf', what: 'AP per Cashout (2 to 6)', from: '15/50/75/125/200', to: '12/33/50/100/175' },
          { target: 'Bronze For Life II', kind: 'nerf', what: 'Armor and Magic Resist', from: '4', to: '3' },
          { target: 'Chosen of the Sun', kind: 'change', what: 'Tier', from: 'Gold', to: 'Silver' },
          { target: 'Component Quest', kind: 'nerf', what: 'Final gold gain', from: '5', to: '1' },
          { target: 'Dummify', kind: 'buff', what: 'Starting health', from: '1000', to: '1500' },
          { target: 'Explosive Growth+', kind: 'nerf', what: 'XP gained per round', from: '10', to: '9' },
          { target: 'Heart of Steel', kind: 'buff', what: 'Max Health gain', from: '16', to: '18' },
          { target: 'Investment Strategy I', kind: 'buff', what: 'Max Health per interest', from: '8', to: '9' },
          { target: 'Investment Strategy I', kind: 'buff', what: 'Initial gold', from: '4', to: '6' },
          { target: 'Investment Strategy II', kind: 'buff', what: 'Max Health per interest', from: '10', to: '12' },
          { target: 'Investment Strategy II', kind: 'buff', what: 'Gold granted', from: '8', to: '10' },
          { target: 'Level Up!', kind: 'buff', what: 'Instant XP', from: '6', to: '10' },
          { target: 'Luxury Sub', kind: 'buff', what: 'Gold granted', from: '3', to: '5' },
          { target: 'Makeshift Armor I', kind: 'disabled', what: 'Disabled on 2-1' },
          { target: 'Makeshift Armor II', kind: 'disabled', what: 'Disabled on 2-1' },
          { target: 'Min-Max', kind: 'buff', what: 'Now grants 4 gold' },
          { target: 'Omega Riftbeast', kind: 'buff', what: 'Alpha Riftbeasts gain 15% bonus HP and 12% bonus Attack Speed' },
          { target: 'Pandora’s Items II', kind: 'buff', what: 'Now grants 4 gold' },
          { target: 'Small Furry Friend', kind: 'buff', what: 'Effectiveness', from: '35%', to: '45%' },
          { target: 'Trait Ladder 4', kind: 'nerf', what: 'Trait cashout gold', from: '6', to: '5' },
          { target: 'Trait Ladder 6', kind: 'nerf', what: 'Trait cashout gold', from: '10', to: '7' },
          { target: 'Trait Ladder 6', kind: 'buff', what: 'Trait cashout cost', from: '3x3 costs', to: '2x3 costs' },
          { target: 'Trait Ladder 7', kind: 'nerf', what: 'Trait cashout', from: 'Component Anvil + 8 gold', to: 'Component Anvil + 2 gold' },
          { target: 'Trait Ladder 8', kind: 'nerf', what: 'Trait cashout', from: '2 Different Components + Reforger', to: '2 Different Components' },
          { target: 'Trait Ladder 9', kind: 'nerf', what: 'Trait cashout', from: '3x5 costs + 2 gold', to: '2x5 costs + 2 gold' },
          { target: 'Verticality II', kind: 'buff', what: 'AD/AP per ally', from: '2%', to: '2.5%' },
          { target: 'Verticality III', kind: 'buff', what: 'AD/AP per ally', from: '3.5%', to: '4%' },
        ],
      },
      {
        title: 'Wisps',
        type: 'other',
        changes: [
          { target: 'Drizzle', kind: 'new', what: 'After 8 seconds of combat your team gains 10 mana', note: 'Blossom upgrade: 15 mana. 0-cost Wisp for stages 4-1 to 5-7.' },
          { target: 'Grove Armor', kind: 'new', what: 'Your highest-health champion gains 15 Armor and 15 Magic Resist', note: 'Blossom upgrade: 25 each. 0-cost Wisp for stages 4-1 to 5-7.' },
          { target: 'Returning Friend', kind: 'new', what: 'Gain a temporary Training Dummy with two Giant’s Belts', note: 'Blossom upgrade: three belts. 0-cost Wisp for stages 4-1 to 5-7.' },
          { target: 'Room for a Shroom', kind: 'new', what: 'Gain 2 random mushrooms', note: 'Blossom upgrade: 3 mushrooms. 0-cost Wisp for stages 4-1 to 5-7.' },
          { target: 'Backrow Star', kind: 'buff', what: 'AS bonus', from: '85%', to: '100%', note: 'Blossom upgrade: 115% to 130%.' },
          { target: 'Forest Guide', kind: 'nerf', what: 'Cost', from: '5 gold', to: '6 gold', note: 'Blossom upgrade: 4 to 5 gold.' },
          { target: 'Giant’s Growth', kind: 'buff', what: 'HP increase', from: '750', to: '800', note: 'Blossom upgrade: 750 to 800.' },
          { target: 'Improved Reach', kind: 'buff', what: 'Cost', from: '2 gold', to: '1 gold', note: 'Blossom upgrade: 2 to 1 gold.' },
          { target: 'Killing Frenzy', kind: 'buff', what: 'AS on kill', from: '115%', to: '130%', note: 'Blossom upgrade: 140% to 160%.' },
          { target: 'Mana Potion', kind: 'nerf', what: 'Mana restored', from: '80', to: '70', note: 'Radiant: 90 to 80.' },
          { target: 'Mana Potion', kind: 'nerf', what: 'Starting mana', from: '20', to: '10', note: 'Radiant: 20 to 10.' },
          { target: 'Stealthy', kind: 'buff', what: 'Duration', from: '6 seconds', to: '8 seconds', note: 'Blossom upgrade: 10 to 12 seconds.' },
        ],
      },
      {
        title: 'Bug fixes',
        type: 'other',
        changes: [
          { target: 'Bug fix', kind: 'fix', what: 'Dead dashing champions are no longer valid combat targets.' },
          { target: 'Bug fix', kind: 'fix', what: 'Xayah’s 4-star ability damage was incorrect.' },
          { target: 'Bug fix', kind: 'fix', what: 'Weight The Worth can no longer grant bugged copies of Adaptors.' },
          { target: 'Bug fix', kind: 'fix', what: 'The unit granted by Late Bloomer can no longer combine with other units on the board after combat.' },
          { target: 'Bug fix', kind: 'fix', what: 'Polymorph no longer runs on ghost armies.' },
          { target: 'Bug fix', kind: 'fix', what: 'The Solar tooltip now highlights correctly at 7 3-stars.' },
          { target: 'Bug fix', kind: 'fix', what: 'Mogul’s Mail was missing a space in its name.' },
          { target: 'Bug fix', kind: 'fix', what: 'Ashe’s celebration animation now plays properly.' },
          { target: 'Bug fix', kind: 'fix', what: 'Blossom-upgraded Pocket Change no longer gives an extra 1 gold when it appears in the shop instead of when purchased.' },
          { target: 'Bug fix', kind: 'fix', what: 'Morgana’s withering zone is no longer oddly rotated if she is knocked up mid-cast.' },
          { target: 'Bug fix', kind: 'fix', what: 'Rare cases where Ezreal’s big cast would not prioritize the largest group are fixed.' },
          { target: 'Bug fix', kind: 'fix', what: 'Artifactinate no longer gives a Spatula when it breaks apart an Emblem built from a Frying Pan.' },
          { target: 'Bug fix', kind: 'fix', what: '3-star Gnar throwing CC-immune targets off the board no longer occasionally destroys them for good.' },
          { target: 'Bug fix', kind: 'fix', what: 'Strongest targeting now breaks ties more consistently.' },
          { target: 'Bug fix', kind: 'fix', what: '“Unstoppable” is no longer capitalized on various tooltips.' },
          { target: 'Bug fix', kind: 'fix', what: 'The carousel tether VFX is easier to see.' },
          { target: 'Bug fix', kind: 'fix', what: 'Bramble Vest’s max health increase is now additive with other max health increases instead of multiplicative.' },
          { target: 'Bug fix', kind: 'fix', what: 'Ezreal’s tooltip now calls the ability “Forest’s Flurry”.' },
          { target: 'Bug fix', kind: 'fix', what: 'Loot orbs sometimes did not land where they were meant to.' },
          { target: 'Bug fix', kind: 'fix', what: 'Scuttle Crab now shows the range extension laser with the increased range.' },
          { target: 'Bug fix', kind: 'fix', what: 'The Indomitable no longer fails to trigger for the rest of combat if the target dies while the hook is in flight.' },
          { target: 'Bug fix', kind: 'fix', what: 'Warmog’s Armor has its apostrophe.' },
          { target: 'Bug fix', kind: 'fix', what: 'The Stealthy Wisp now says it affects your 3 strongest Assassins or Fighters.' },
          { target: 'Bug fix', kind: 'fix', what: 'Kha’Zix no longer targets an enemy that has no open adjacent hex for him to jump to.' },
          { target: 'Bug fix', kind: 'fix', what: 'Improved logic for acquiring 2- and 3-star champions when the bench is full.' },
          { target: 'Bug fix', kind: 'fix', what: 'Various bugs with Ghost Armies and missing stats, items and traits are fixed.' },
          { target: 'Bug fix', kind: 'fix', what: 'Auto-deploying Elderwood champions could cause the summons to fail to appear.' },
          { target: 'Bug fix', kind: 'fix', what: 'Various bugs with Thief’s Gloves and edge cases are fixed.' },
          { target: 'Bug fix', kind: 'fix', what: 'Legion of Threes no longer appears in Emblem Ensemble.' },
          { target: 'Bug fix', kind: 'fix', what: 'Blossom Polymorph Wisps no longer prioritize fielded champions over benched ones.' },
          { target: 'Bug fix', kind: 'fix', what: 'Heart of Steel can now stack even if the item is equipped mid-combat.' },
          { target: 'Bug fix', kind: 'fix', what: 'URF and Trait Tree are now mutually exclusive.' },
          { target: 'Bug fix', kind: 'fix', what: 'Ashe’s ability trail VFX no longer goes missing on occasion.' },
          { target: 'Bug fix', kind: 'fix', what: 'The opponent’s Empowered Hexes render more consistently.' },
          { target: 'Bug fix', kind: 'fix', what: 'A champion can no longer be barred from being sold when it sat in the previous slot of a recently starred-up champion.' },
          { target: 'Bug fix', kind: 'fix', what: 'Sivir would occasionally go missing on ghost army boards.' },
          { target: 'Bug fix', kind: 'fix', what: 'Units with Thief’s Gloves can no longer obtain 5 items in rare situations.' },
          { target: 'Bug fix', kind: 'fix', what: 'Buying a unit at the same time as LeBlanc prints a different unit while the bench is full no longer creates an invisible copy.' },
          { target: 'Bug fix', kind: 'fix', what: 'Arachnophobia: ranged champions no longer prioritize Elise over other magic tanks at the start of a combat round.' },
          { target: 'Bug fix', kind: 'fix', what: 'A Recurve Bow obtained from PvE loot orbs could not always be equipped onto a champion.' },
          { target: 'Bug fix', kind: 'fix', what: 'Combat could fail to resolve if a 3-star Draven cast before a 3-star Ivern.' },
          { target: 'Bug fix', kind: 'fix', what: 'The BFF’s and the Rider’s health bars no longer appear together after being transported to different boards.' },
          { target: 'Bug fix', kind: 'fix', what: 'Adaptors failed to gain the bonus from the Double Trouble augment.' },
          { target: 'Bug fix', kind: 'fix', what: 'The Eclipse trait no longer becomes a white box on the end-of-game trait tracker.' },
          { target: 'Bug fix', kind: 'fix', what: 'Karma is highlighted again when hovered during the Planning Phase.' },
          { target: 'Bug fix', kind: 'fix', what: 'Selling a unit during a match no longer leaves a unit drop VFX behind.' },
          { target: 'Bug fix', kind: 'fix', what: 'Fixed various server crashes, cleaned up lingering orb VFX during scouting and fixed fielding a champion at the last second failing under high network latency.' },
        ],
      },
    ],
    source: { label: 'Official 18.4 patch notes', url: PATCH_18_4_URL },
  },
  {
    id: '18-3b',
    label: '18.3b',
    title: 'Kha’Zix and Blackthorn trimmed, 18.2b changes restored',
    date: '2026-09-24',
    kind: 'mid-patch',
    summary:
      'A mid-patch update that answers meta shifts the main patch missed and restores several 18.2b balance changes that were unintentionally rolled back in 18.3. A hotfix on September 28 switched off the Major Polymorph Wisp.',
    groups: [
      {
        title: 'Traits',
        type: 'trait',
        changes: [{ target: 'Blackthorn', kind: 'nerf', what: 'AP sacrifice base damage amp', from: '14%', to: '12%' }],
      },
      {
        title: 'Champions',
        type: 'unit',
        changes: [
          { target: 'Kha’Zix', kind: 'nerf', what: 'Ability damage', from: '285/400/580', to: '265/370/535 AP' },
          { target: 'Kha’Zix', kind: 'nerf', what: 'Damage to isolated targets', from: '310/445/660', to: '285/410/605 AP' },
          { target: 'Brambleback', kind: 'buff', what: 'Casts its ability slightly faster' },
        ],
      },
      {
        title: 'Restored from 18.2b',
        type: 'unit',
        changes: [
          { target: 'Camille', kind: 'nerf', what: 'Damage', from: '160/240/410/700', to: '150/225/375/640 AD' },
          { target: 'LeBlanc', kind: 'nerf', what: 'Clone chance', from: '10/15/40%', to: '10/15/30%' },
          { target: 'Teemo', kind: 'nerf', what: 'Small shroom damage', from: '60/90/135', to: '55/82/130 AP' },
          { target: 'Ashe', kind: 'nerf', what: 'Trail duration', from: '4 seconds', to: '3 seconds' },
          { target: 'Ashe', kind: 'buff', what: 'Trail damage over time', from: '5/8', to: '9/14 AD' },
          { target: 'Draven', kind: 'nerf', what: 'Bounty goals', note: 'Six 4-cost casts instead of five, 60 attacks instead of 50, 10,000 damage instead of 8,000 and 8 kills instead of 6.' },
          { target: 'Draven', kind: 'nerf', what: 'Reward for 8 casts', from: '10 rerolls', to: '6 rerolls' },
        ],
      },
      {
        title: 'Systems',
        type: 'other',
        changes: [
          {
            target: 'Targeting',
            kind: 'revert',
            what: 'An 18.2 champion targeting change is back to Set 17 behavior while early-combat melee targeting is investigated',
          },
        ],
      },
      {
        title: 'Temporarily disabled',
        type: 'augment',
        changes: [
          { target: 'Challenger’s Grace', kind: 'disabled', what: 'Augment disabled' },
          { target: 'Dark Ritual', kind: 'disabled', what: 'Augment disabled' },
          { target: 'Infinity Protection', kind: 'disabled', what: 'Augment disabled' },
          { target: 'Nesting Dolls', kind: 'disabled', what: 'Augment disabled' },
          {
            target: 'Major Polymorph Wisp',
            kind: 'disabled',
            what: 'Off until patch 18.4',
            note: 'Hotfix on September 28, after an exploit let players two-star 5-costs far too early.',
          },
        ],
      },
    ],
    source: { label: 'Official 18.3 patch notes (mid-patch updates)', url: PATCH_18_3_URL },
  },
  {
    id: '18-3',
    label: '18.3',
    title: 'Reroll buffs, capped trait ceilings and stronger combat augments',
    date: '2026-09-23',
    kind: 'patch',
    summary:
      'A focused patch: small, targeted champion and trait changes that lower power ceilings or raise power floors, plus broad buffs to combat augments. Wolf Bros return as a level 6 reroll option.',
    groups: [
      {
        title: 'Traits',
        type: 'trait',
        changes: [
          { target: 'Coven', kind: 'buff', what: 'Essence per loss', from: '18/25/32/60', to: '22/28/35/60' },
          { target: 'Defender', kind: 'nerf', what: 'Resists', from: '25/60/120', to: '25/60/115' },
          { target: 'Hunter', kind: 'nerf', what: 'Bonus AD', from: '20/30/45/65%', to: '20/30/40/60%' },
          { target: 'Inferno', kind: 'nerf', what: 'Burn, % of max Health', from: '1/1/3.5/4.5%', to: '1/1/3/4%' },
          { target: 'Invoker', kind: 'nerf', what: 'Mana regen', from: '3/4/6/9', to: '3/4/6/8' },
          {
            target: 'Blossom',
            kind: 'nerf',
            what: 'Charms toned down across the board',
            note: 'For example Combust 22% to 18%, Mana-Rich Soil 25% to 20%, Stand Alone 22% to 20% and Hugify 600 to 500 Health.',
          },
        ],
      },
      {
        title: 'Champions',
        type: 'unit',
        changes: [
          { target: 'Alistar', kind: 'buff', what: 'Heal', from: '200/260/320', to: '230/300/400 AP' },
          { target: 'Alistar', kind: 'buff', what: 'Damage', from: '100/150/225', to: '180/270/420 AP' },
          { target: 'Azir', kind: 'buff', what: 'Soldier damage', to: '46/69/110 AP' },
          { target: 'Cassiopeia', kind: 'buff', what: 'Ability damage', to: '425/630/1020 AP' },
          { target: 'Gromp', kind: 'buff', what: 'Damage over time', to: '175/265/410 AP' },
          { target: 'Karma', kind: 'buff', what: 'Explosion damage', from: '120/180/270/460', to: '125/185/300/515 AP' },
          { target: 'Lillia', kind: 'buff', what: 'Heal', from: '325/475', to: '350/525 AP' },
          { target: 'Lux (Solar)', kind: 'buff', what: 'Bonus per three-star', from: '+12%', to: '+15%' },
          { target: 'Murkwolf', kind: 'buff', what: 'Empowered attack', to: '65/100/160 AD' },
          {
            target: 'Nidalee',
            kind: 'nerf',
            what: 'AD form damage',
            from: '225/340',
            to: '210/315 AD',
            note: 'Also fixes a bug that gave 60% Armor Penetration instead of 40%.',
          },
          { target: 'Nidalee', kind: 'change', what: 'AP form third attack', to: '330/500% AP' },
          { target: 'Ornn', kind: 'nerf', what: 'Three-star Forge Power bonus', from: '+100%', to: '+85%' },
          { target: 'Ornn', kind: 'buff', what: 'Second Artifact threshold', from: '155,000', to: '140,000 Forge Power' },
          { target: 'Rammus', kind: 'buff', what: 'Shield', to: '400/550/725' },
          { target: 'Taric', kind: 'change', what: 'Passive shield 75/150, heal 275/450 AP' },
          { target: 'Veigar', kind: 'nerf', what: 'AP per kill', from: '3%', to: '2%' },
          { target: 'Veigar', kind: 'buff', what: 'Base damage', to: '200/300/450/765 AP' },
          { target: 'Warwick', kind: 'buff', what: 'Damage', to: '230/345/535 AD' },
          { target: 'Warwick', kind: 'buff', what: 'Healing', from: '20%', to: '25%' },
        ],
      },
      {
        title: 'Items and emblems',
        type: 'item',
        changes: [
          { target: 'Brawler Emblem', kind: 'buff', what: 'Max Health', from: '2%', to: '2.5%' },
          { target: 'Eternal Pact', kind: 'nerf', what: 'Tank mana', from: '15', to: '10' },
          { target: 'Hunter Emblem', kind: 'nerf', what: 'AD per takedown', from: '18%', to: '15%' },
          { target: 'Invoker Emblem', kind: 'nerf', what: 'Mana regen', from: '3', to: '2' },
          { target: 'Juggernaut Emblem', kind: 'nerf', what: 'Mana on death', from: '15', to: '10' },
          { target: 'Statikk Shiv', kind: 'buff', what: 'AP', from: '15%', to: '25%' },
          { target: 'The Collector', kind: 'nerf', what: 'AD', from: '40%', to: '35%' },
        ],
      },
      {
        title: 'Wisps',
        type: 'other',
        changes: [
          { target: 'Stat Booster Wisps', kind: 'nerf', what: 'Armor and Magic Resist', from: '10', to: '8' },
          { target: 'Stat Booster Wisps', kind: 'nerf', what: 'Attack Speed', from: '8%', to: '6%' },
          { target: 'Blood and Iron', kind: 'nerf', what: 'Cost', from: '3 gold', to: '4 gold' },
          { target: 'Three Me', kind: 'nerf', what: 'Cost', from: '9 gold', to: '10 gold' },
          { target: 'Combust', kind: 'nerf', what: 'Strength', from: '18%', to: '15%' },
          { target: 'Mana-Rich Soil', kind: 'nerf', what: 'Strength', from: '18%', to: '15%' },
        ],
      },
      {
        title: 'Augments',
        type: 'augment',
        changes: [
          { target: 'Giant and Mighty', kind: 'buff', what: 'Health', to: '225' },
          { target: 'Group Hug I', kind: 'buff', what: 'Resists', to: '7' },
          { target: 'Group Hug II', kind: 'buff', what: 'Resists', to: '10' },
          { target: 'Hold the Line', kind: 'buff', what: 'AD and AP', to: '11%' },
          { target: 'Jeweled Lotus I', kind: 'buff', what: 'Crit chance', to: '15%' },
          { target: 'Early Learnings', kind: 'nerf', what: 'Baseline AD and AP', from: '5%', to: '3%' },
          { target: 'Electrocharge I', kind: 'nerf', what: 'Damage', to: '25/40/60/80' },
          { target: 'Item Extraction', kind: 'change', what: 'Extracts 3 times instead of 4 and grants an extra Azir' },
          { target: 'Verticality', kind: 'change', what: 'Only offered with at least 4 units of a trait' },
          { target: 'Upward Mobility', kind: 'change', what: 'Rerolls on level 2 instead of 1' },
          {
            target: 'We Stick Together',
            kind: 'fix',
            what: 'No more duplicate emblems',
            note: 'It also no longer hands out emblems for tiny traits, Juggernaut, Brawler or Defender.',
          },
        ],
      },
    ],
    source: { label: 'Official 18.3 patch notes', url: PATCH_18_3_URL },
  },
  {
    id: '18-2',
    label: '18.2',
    title: 'Cheaper Wisps and a faster level 8',
    date: '2026-09-10',
    kind: 'patch',
    summary:
      'The first balance patch of the set made combat Wisps cheaper, shortened the road to level 8 and pushed Blackthorn and the legendary units up. The 18.2b mid-patch on September 14 walked back cheaper XP for levels 9 and 10 to cool off fast-9 play.',
    groups: [
      {
        title: 'Systems',
        type: 'other',
        changes: [
          { target: 'Leveling', kind: 'change', what: 'Leveling from 7 to 8 costs less, so level 8 comes sooner' },
          {
            target: 'Leveling',
            kind: 'revert',
            what: '18.2b: XP for levels 9 and 10 is back to its launch cost',
            note: 'September 14. The cheaper 7 to 8 step stayed.',
          },
        ],
      },
      {
        title: 'Wisps',
        type: 'other',
        changes: [
          { target: 'Barrier', kind: 'buff', what: 'Cost', from: '4 gold', to: '3 gold' },
          { target: 'Combust', kind: 'buff', what: 'Cost', from: '5 gold', to: '3 gold' },
          { target: 'Lightning Storm', kind: 'buff', what: 'Cost', from: '5 gold', to: '3 gold' },
          { target: 'Cutpurse', kind: 'buff', what: 'Cost', from: '3 gold', to: '2 gold' },
        ],
      },
      {
        title: 'Traits',
        type: 'trait',
        changes: [
          {
            target: 'Blackthorn',
            kind: 'buff',
            what: 'Health',
            from: '175/300/550',
            to: '175/350/600',
            note: 'Makes the 4 and 6 breakpoints worth playing.',
          },
          { target: 'Solar', kind: 'buff', what: 'Starting bonus', from: '7%', to: '8%' },
          { target: 'Solar', kind: 'nerf', what: 'Late-game three-star Attack Speed', from: '18%', to: '15%' },
        ],
      },
      {
        title: 'Champions',
        type: 'unit',
        changes: [
          { target: 'Ashe', kind: 'buff', what: 'Arrow damage', to: '465/700 AD' },
          { target: 'Ivern', kind: 'buff', what: 'Starting hexes', from: '2', to: '3' },
          { target: 'LeBlanc', kind: 'nerf', what: 'Clone chance', from: '10/15/40%', to: '10/15/30%', note: 'More ability damage to compensate.' },
          { target: 'Lux', kind: 'buff', what: 'Ability damage', to: '375/565 AP' },
          { target: 'Sentinel', kind: 'change', what: 'Now targets the largest enemy line' },
          { target: 'Sentinel', kind: 'nerf', what: 'Shield', from: '400/500', to: '350/450 AP' },
        ],
      },
      {
        title: 'Items',
        type: 'item',
        changes: [
          { target: 'Bloodthirster', kind: 'buff', what: 'Shield triggers at', from: '40% Health', to: '50% Health' },
          { target: 'Edge of Night', kind: 'change', what: 'Triggers at', from: '60% Health', to: '40% Health' },
          { target: 'Hand of Justice', kind: 'buff', what: 'Omnivamp', from: '12%', to: '15%' },
        ],
      },
      {
        title: 'Augments',
        type: 'augment',
        changes: [
          { target: 'Consuming Flora', kind: 'nerf', what: 'Bonus', from: '200%', to: '150%', note: 'Also limited to one player per lobby.' },
          { target: 'Dark Ritual', kind: 'change', what: 'Limited to one player per lobby' },
          { target: 'Coven Acolyte', kind: 'change', what: 'Limited to one player per lobby' },
        ],
      },
    ],
    source: {
      label: 'Official 18.2 patch notes',
      url: 'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/teamfight-tactics-patch-18-2/',
    },
  },
  {
    id: '18-1',
    label: '18.1',
    title: 'Enchanted Wilds arrives',
    date: '2026-08-26',
    kind: 'launch',
    summary:
      'Set 18 launched as the first TFT set running on Unreal Engine, bringing Wisps, the return of the classic Carousel, playable jungle monsters and Lux as a shape-shifting Avatar. Set 17: Space Gods stayed playable alongside it for a limited time.',
    groups: [
      {
        title: 'New in this set',
        type: 'other',
        changes: [
          {
            target: 'Wisps',
            kind: 'new',
            what: 'One-time effects in the rightmost shop slot of every other shop',
            note: 'Buy one per round during planning. Seven kinds: Champion, Combat, Misc, Shop, Gold/XP, Risky and Item.',
          },
          { target: 'Carousel', kind: 'new', what: 'The pre-Set 17 Carousel is back, with better odds of higher-cost champions' },
          { target: 'Riftbeasts', kind: 'new', what: 'Jungle monsters and the Elder Dragon are playable units' },
          { target: 'Lux, the Avatar', kind: 'new', what: 'A 5-cost in nine origin forms whose chosen trait counts twice' },
          { target: 'Opening encounters', kind: 'change', what: 'Refreshed with lower-variance options' },
          { target: 'Targeting', kind: 'change', what: 'Units no longer lose their target after crowd control' },
        ],
      },
      {
        title: 'Engine',
        type: 'other',
        changes: [
          {
            target: 'Unreal Engine',
            kind: 'new',
            what: 'The game runs on Unreal Engine from this set on',
            note: 'The PC client stays on the old platform until the standalone TFT client ships, now planned for November 3, with patch 18.6.',
          },
          {
            target: 'Launch week',
            kind: 'fix',
            what: 'Mid-patch updates from August 27 to September 1 fixed more than 40 bugs, memory leaks and performance problems',
          },
        ],
      },
    ],
    source: {
      label: 'Official 18.1 patch notes',
      url: 'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/teamfight-tactics-patch-18-1',
    },
  },
];

/** The note /news opens on while a set is the one shown: that set's newest, else the newest of an earlier set. */
export const homeNote = (setNumber: number): PatchNote =>
  PATCH_NOTES.find((n) => noteSet(n) === setNumber) ?? PATCH_NOTES.find((n) => noteSet(n) < setNumber) ?? PATCH_NOTES[0];

export const SET_OVERVIEW = {
  title: 'Enchanted Wilds at a glance',
  intro:
    'A shifting forest where rival clans fight for territory and magical Wisps empower whoever earns their trust. 65 champions, 13 origins, 12 classes and 11 one-unit traits.',
  mechanics: [
    {
      name: 'Wisps',
      body: 'One-time effects sold in the rightmost shop slot of every other shop, one per round. They range from combat power and economy to items and risky gambles, and later in the game every other Wisp offered is a combat one.',
    },
    {
      name: 'Lux, the Avatar',
      body: 'A 5-cost who comes in nine origin forms. Her chosen trait counts twice, you can field only one Avatar, and only one player per lobby can own an Avatar of a given trait.',
    },
    {
      name: 'Riftbeasts and the Elder Dragon',
      body: 'Jungle monsters are playable. The Elder Dragon takes two team slots and adds two to Riftbeast, and the top Riftbeast breakpoint raises your maximum team size.',
    },
    { name: 'The Carousel', body: 'The pre-Set 17 Carousel is back, with better odds of higher-cost champions.' },
  ],
  origins: ['Blackthorn', 'Blossom', 'Coven', 'Elderwood', 'Fae', 'Flora Fatalis', 'Inferno', 'Lunar', 'Primal', 'Riftbeast', 'Rival', 'Solar', 'Sprykin'],
  classes: ['Adaptor', 'Brawler', 'Defender', 'Executioner', 'Hunter', 'Invoker', 'Juggernaut', 'Rapidfire', 'Ravager', 'Spellweaver', 'Summoner', 'Vanguard'],
  source: { label: 'Official Set 18 overview', url: 'https://teamfighttactics.leagueoflegends.com/en-us/set-overview/tft-set-18-enchanted-wilds/' },
};

interface EsportsEvent {
  name: string;
  dates: string;
  /** First day of the event (UTC), to mark the one that is live */
  starts?: string;
  /** Last day of the event (UTC), to mark finished events. Leave out while the dates are not announced. */
  ends?: string;
  /** True while Riot has not announced the dates; such events are listed last and never count as next or done. */
  tba?: boolean;
  /** Small label above the name: the circuit entries have none, Set 19 milestones say "Set 19". */
  tag?: string;
  detail: string;
}

export const ESPORTS: EsportsEvent[] = [
  { name: 'Riftbeast Cup', dates: 'Sep 4–6', starts: '2026-09-04', ends: '2026-09-06', detail: 'TFT Pro Circuit cup in every region, $30,200 per region.' },
  { name: 'Elderwood Cup', dates: 'Sep 18–20', starts: '2026-09-18', ends: '2026-09-20', detail: 'Pro Circuit cup with paired regions facing off, $30,200 per region.' },
  { name: 'Tactician’s Trials 1', dates: 'Sep 19–20, 25–27', starts: '2026-09-19', ends: '2026-09-27', detail: 'Open qualifier in Americas, EMEA and APAC starting from 256 players, $12,500 per event.' },
  { name: 'Blossom Cup', dates: 'Oct 2–4', starts: '2026-10-02', ends: '2026-10-04', detail: 'Final Pro Circuit cup of the set, $30,200 per region.' },
  { name: 'Tactician’s Trials 2', dates: 'Oct 10–11, 16–18', starts: '2026-10-10', ends: '2026-10-18', detail: 'Second open qualifier, $12,500 per event.' },
  { name: 'Regional Finals', dates: 'Oct 23–25, Oct 30 – Nov 1', starts: '2026-10-23', ends: '2026-11-01', detail: 'The top 64 of Americas, EMEA and APAC over two weekends: the first cuts 48 players to 16, Pro Circuit players join on the second. $50,000 per region; the best go to the Tactician’s Crown (Americas 5, EMEA 5, APAC 7).' },
  { name: 'Tactician’s Superbrawl', dates: 'Nov 6–8', starts: '2026-11-06', ends: '2026-11-08', detail: '4v4 team tournament: 96 teams per region, single elimination, best of three, up to two Pro Circuit players per team. Qualification snapshot on November 2; the winning four earn Set 19 Tactician’s Trials spots.' },
  { name: 'Tactician’s Crown', dates: 'Nov 13–15', starts: '2026-11-13', ends: '2026-11-15', detail: '40 players worldwide over three days for $470,000, $150,000 to the champion. The world championship of Set 18, where Riot also reveals what comes next for TFT.' },
  { name: 'Prismatic Tour on the PBE', tag: 'Set 19', dates: 'Nov 17', starts: '2026-11-17', ends: '2026-11-17', detail: 'Set 19 opens on the test servers, two days after Riot’s reveal: 94 champions, 14 bands and the return of unlocks.' },
  { name: 'Prismatic Tour live', tag: 'Set 19', dates: 'Dec 2', starts: '2026-12-02', ends: '2026-12-02', detail: 'Patch 19.1 opens Set 19 on all servers. Riot published its notes on December 1.' },
  { name: 'TFT Vegas Open', tag: 'Set 19', dates: 'Dec 11–13', starts: '2026-12-11', ends: '2026-12-13', detail: 'In-person event in Las Vegas at Convergence Fest, played on Set 19. $311,300 for the top 128, $100,000 to the champion.' },
];

export const ESPORTS_SOURCE = {
  label: 'Compete in Enchanted Wilds',
  url: 'https://teamfighttactics.leagueoflegends.com/en-us/news/esports/compete-in-enchanted-wilds/',
};

export const OFFICIAL_LINKS = [
  { label: 'TFT patch notes', url: 'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/' },
  { label: 'Set 18 overview', url: SET_OVERVIEW.source.url },
  { label: 'Unreal Engine migration FAQ', url: 'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/faq-tft-unreal-migration/' },
  { label: 'Esports calendar', url: ESPORTS_SOURCE.url },
  { label: 'Patch schedule', url: 'https://support.riotgames.com/tft/events/patch-schedule-teamfight-tactics' },
  { label: 'Regional Finals guide', url: 'https://teamfighttactics.leagueoflegends.com/en-us/news/esports/regional-finals-2026-everything-you-need-to-know' },
  { label: 'Vegas Open info', url: 'https://teamfighttactics.leagueoflegends.com/en-us/news/esports/tft-vegas-open-2026-competitor-info/' },
];
