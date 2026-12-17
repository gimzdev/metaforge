/**
 * Patch news summarized from Riot's notes for the live set (Set 19, Prismatic Tour), and its competitive calendar; the
 * patch calendar lives in src/config/game.ts. Targets use in-game names so the page can attach the right icon and link.
 * The notes of Set 18 left with 1.0.14: MetaForge shows the set that is played.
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

const PATCH_19_1_URL = 'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/teamfight-tactics-patch-19-1/';
const PATCH_19_2_URL = 'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/teamfight-tactics-patch-19-2/';

// Newest first, and only patches whose notes Riot has published: an entry is written from those notes, never from the
// schedule.
/** The set a note belongs to: the first number of its label ("19.1" is Set 19's). */
export const noteSet = (note: Pick<PatchNote, 'label'>) => Number(note.label.split('.')[0]);
/** Where Riot publishes every TFT patch's notes. */
export const RIOT_PATCH_NOTES_URL = 'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/';

export const PATCH_NOTES: PatchNote[] = [
  {
    // Riot's 19.2 notes came out on December 15 (19:00 UTC); the patch went live the day after (config/game.ts).
    id: '19-2',
    label: '19.2',
    title: 'The first big patch of Prismatic Tour',
    date: '2026-12-16',
    kind: 'patch',
    summary:
      'Riot’s first big patch of the set opens up the meta. Arcanist, Heartsteel, Hitmaker and Jazz go up, Classical trades healing for damage, Illbeats pays less gold late and True Damage’s B-Side costs less. Ziggs, Gragas, Jax, Seraphine, Ashe and Graves come down; Lillia, Neeko, Camille, K’Sante, Dr. Mundo, Smeech and Twisted Fate go up. Three-star 4-costs heal and shield less, three-star 5-costs hit far harder. Dragon’s Claw, Adaptive Helm and Nashor’s Tooth are stronger, Lich Bane and Blighting Jewel weaker. A new augment builds around Kai’Sa and Evelynn, Star Power is off until 19.3, and Double Up gives less loot.',
    groups: [
      {
        title: 'Traits',
        type: 'trait',
        changes: [
          { target: 'Arcanist', kind: 'buff', what: '6-piece Ability Power for the team', from: '30%', to: '35%' },
          { target: 'Arcanist', kind: 'buff', what: '6-piece Ability Power for Arcanists', from: '75%', to: '80%' },
          { target: 'Classical', kind: 'nerf', what: '4-piece heal', from: '10%', to: '8%' },
          { target: 'Classical', kind: 'buff', what: '6-piece Damage Amp', from: '35%', to: '38%' },
          { target: 'Heartsteel', kind: 'buff', what: '7-piece enhanced effect', from: '+120%', to: '+140%' },
          { target: 'Hitmaker', kind: 'buff', what: '4-piece Big Shot Attack Damage', from: '40%', to: '45%' },
          { target: 'Illbeats', kind: 'buff', what: 'Gold chance', from: '0–18%', to: '0–24%' },
          { target: 'Illbeats', kind: 'nerf', what: 'Gold per kill on Stage 4', from: '2', to: '1' },
          { target: 'Illbeats', kind: 'nerf', what: 'Gold per kill from Stage 6', from: '3/4/6', to: '2' },
          { target: 'Ionic Spark', kind: 'change', what: 'Prismatic: the waves of fans ramp up over the combat' },
          { target: 'Jazz', kind: 'change', what: '4-piece reworked: Jazz champions gain 50% more from it' },
          { target: 'True Damage', kind: 'buff', what: 'B-Side penalty on a loss', from: '20%', to: '10%' },
          { target: 'True Damage', kind: 'buff', what: 'B-Side Bling per loss', from: '20', to: '22' },
          { target: 'True Damage', kind: 'buff', what: 'A win on the B-Side after the Prismatic quest no longer drains Bling' },
        ],
      },
      {
        title: 'Champions',
        type: 'unit',
        changes: [
          { target: 'Lillia', kind: 'buff', what: 'Heal', from: '305/375/575/775 AP', to: '330/400/600/800 AP' },
          { target: 'Neeko', kind: 'buff', what: 'Ability damage', from: '70/105/155/275 AP', to: '74/110/165/285 AP' },
          { target: 'Varus', kind: 'buff', what: 'Mana', from: '30/70', to: '30/65' },
          { target: 'Ziggs', kind: 'nerf', what: 'On-hit damage', from: '37/56/84 AP', to: '33/50/75 AP' },
          { target: 'Ashe', kind: 'nerf', what: 'On-hit effectiveness', from: '60%', to: '45%' },
          { target: 'Camille', kind: 'buff', what: 'Ability damage', from: '180/270/450/800 AD', to: '195/290/475/825 AD' },
          { target: 'Gragas', kind: 'nerf', what: 'Heal', from: '60/66/74/85 AP', to: '55/60/65/75 AP' },
          { target: 'Jax', kind: 'nerf', what: 'EDM laser damage', from: '50/75/115 AP', to: '42/63/100 AP' },
          { target: 'Lulu', kind: 'fix', what: 'Whimsy’s on-hit damage follows the on-hit effectiveness of other champions', note: 'Riot lowered Ashe’s on-hit effectiveness with this fix in mind.' },
          { target: 'Renata Glasc', kind: 'buff', what: 'Ability damage', from: '160/240/580/985 AP', to: '175/260/600/1000 AP' },
          { target: 'Seraphine', kind: 'nerf', what: 'Ability damage', from: '550/825/1160 AP', to: '520/780/1150 AP' },
          { target: 'Tristana', kind: 'buff', what: 'Ability damage', from: '135/205/310/530 AD', to: '140/210/315/535 AD' },
          { target: 'Briar', kind: 'buff', what: 'Enhanced attack damage', from: '80/120/190 AD', to: '83/125/210 AD' },
          { target: 'Ekko', kind: 'buff', what: 'Rewind passive', from: '30%', to: '35%' },
          { target: 'Evelynn', kind: 'nerf', what: 'Resists ignored', from: '40%', to: '35%' },
          { target: 'K’Sante', kind: 'buff', what: 'Shield', from: '550/650/800/950 AP', to: '600/700/850/1000 AP' },
          { target: 'Aurora', kind: 'change', what: 'Longest leap of her Ability', from: '10 hexes', to: '4 hexes' },
          { target: 'Aurora', kind: 'buff', what: 'Her attacks fly faster' },
          { target: 'Graves', kind: 'nerf', what: 'On-hit effectiveness', from: '60%', to: '40%' },
          { target: 'Jinx', kind: 'buff', what: 'Damage per missile', from: '43/65 AD', to: '45/68 AD' },
          { target: 'Kayle', kind: 'change', what: 'Ability duration', from: '4s', to: '4.5s', note: 'Meant to be power neutral: a bug let it last 4 to 4.4 seconds depending on her Attack Speed.' },
          { target: 'Thresh', kind: 'buff', what: 'Initial heal', from: '320/440 AP', to: '340/475 AP' },
          { target: 'Yuumi', kind: 'buff', what: 'Disc damage', from: '195/295 AP', to: '200/300 AP' },
          { target: 'Yuumi', kind: 'buff', what: 'Topple damage on the main target', from: '40%', to: '45%' },
          { target: 'Akali (K/DA)', kind: 'nerf', what: 'Vulnerability from her Ability', from: '10%', to: '8%' },
          { target: 'Aphelios', kind: 'buff', what: 'Attack Damage', from: '60', to: '65' },
          { target: 'Dr. Mundo', kind: 'buff', what: 'Armor and Magic Resist', from: '60', to: '65' },
          { target: 'Dr. Mundo', kind: 'buff', what: 'Upfront heal', from: '30%', to: '40%' },
          { target: 'Dr. Mundo', kind: 'buff', what: 'Healing, share of Health', from: '10%', to: '12%' },
          { target: 'Dr. Mundo', kind: 'buff', what: 'Healing, Ability Power', from: '425/475', to: '450/550' },
          { target: 'Nunu', kind: 'buff', what: 'Casts needed for Disco', from: '6', to: '5' },
          { target: 'Smeech', kind: 'buff', what: 'Swipe damage', from: '200/300 AD', to: '215/330 AD' },
          { target: 'Smeech', kind: 'buff', what: 'Shield', from: '200/300 AP', to: '250/325 AP' },
          { target: 'Twisted Fate', kind: 'buff', what: 'Damage on the primary target', from: '110/165 AP', to: '125/190 AP' },
          { target: 'Twisted Fate', kind: 'change', what: '5 of a Kind cashout', from: '2 Twisted Fates, a Component Anvil and 5 gold', to: '1 Twisted Fate, a Component Anvil and 12 gold' },
        ],
      },
      {
        title: 'Three-star 4-costs and 5-costs',
        type: 'unit',
        changes: [
          { target: 'Garen', kind: 'nerf', what: '3-star heal', from: '2400 AP', to: '1500 AP' },
          { target: 'Garen', kind: 'nerf', what: '3-star damage', from: '2800 AP', to: '1500 AP' },
          { target: 'Leona', kind: 'nerf', what: '3-star shield', from: '2000 AP', to: '1500 AP' },
          { target: 'Shyvana', kind: 'nerf', what: '3-star dragon Health', from: '3000', to: '2000' },
          { target: 'Thresh', kind: 'nerf', what: '3-star heal', from: '2000 AP', to: '1500 AP' },
          { target: 'Yorick', kind: 'nerf', what: '3-star heal', from: '2000 AP', to: '1500 AP' },
          { target: 'Zac', kind: 'nerf', what: '3-star heal', from: '2500 AP', to: '1500 AP' },
          { target: 'Aphelios', kind: 'buff', what: '3-star Ability damage', from: '3000 AD', to: '8000 AD' },
          { target: 'Nidalee', kind: 'buff', what: '3-star spear damage', from: '3000 AP', to: '8000 AP' },
          { target: 'Nidalee', kind: 'buff', what: '3-star pounce damage', from: '2000 AP', to: '4000 AP' },
          { target: 'Pyke', kind: 'buff', what: '3-star X damage', from: '4000 AD', to: '8000 AD' },
          { target: 'Pyke', kind: 'buff', what: '3-star dash damage', from: '800 AD', to: '1000 AD' },
          { target: 'Pyke', kind: 'buff', what: '3-star splash damage', from: '1600 AD', to: '2000 AD' },
          { target: 'Vi', kind: 'buff', what: '3-star Ability damage', from: '1500 AD', to: '8000 AD' },
          { target: 'Vladimir', kind: 'buff', what: '3-star small cast damage', from: '999 AP', to: '1500 AP' },
        ],
      },
      {
        title: 'Encounters',
        type: 'other',
        changes: [
          { target: 'Gold Subscription', kind: 'fix', what: 'Grants gold every Stage, not every odd Stage' },
          { target: 'Superstar', kind: 'nerf', what: 'Rounds between champions granted', from: '2', to: '3' },
          { target: 'Superstar', kind: 'change', what: 'Counts every combat, not only combats against players' },
        ],
      },
      {
        title: 'Items',
        type: 'item',
        changes: [
          { target: 'Adaptive Helm', kind: 'buff', what: 'Armor and Magic Resist bonus', from: '30', to: '35' },
          { target: 'Radiant Adaptive Helm', kind: 'buff', what: 'Armor and Magic Resist bonus', from: '80', to: '85' },
          { target: 'Dragon’s Claw', kind: 'buff', what: 'Share of max Health', from: '6%', to: '9%' },
          { target: 'Nashor’s Tooth', kind: 'buff', what: 'Attack Speed', from: '10%', to: '15%' },
          { target: 'Steadfast Heart', kind: 'buff', what: 'Health', from: '250', to: '300' },
        ],
      },
      {
        title: 'Artifacts',
        type: 'item',
        changes: [
          { target: 'Blighting Jewel', kind: 'nerf', what: 'Magic Resist reduction', from: '3', to: '2' },
          { target: 'Forbidden Idol', kind: 'buff', what: 'Share converted into a shield', from: '40%', to: '50%' },
          { target: 'Lich Bane', kind: 'nerf', what: 'Damage by Stage', from: '200/200/300/400/500/600/600/600', to: '175/175/275/375/475/575/575/575' },
          { target: 'Rapid Firecannon', kind: 'buff', what: 'Damage Amp', from: '5%', to: '8%' },
          { target: 'Seeker’s Armguard', kind: 'buff', what: 'Armor and Magic Resist', from: '10', to: '15' },
          { target: 'Seeker’s Armguard', kind: 'buff', what: 'Omnivamp', from: '20', to: '25' },
          { target: 'Indomitable', kind: 'change', what: 'Its tooltip says it is unique: one per champion' },
        ],
      },
      {
        title: 'Augments',
        type: 'augment',
        changes: [
          { target: 'Hundred Percent Chance Of Slay', kind: 'new', what: 'Gives a Kai’Sa and an Evelynn. Each attack of your strongest Kai’Sa gives her and your strongest Evelynn 3% Critical Strike Chance; at 100% Evelynn executes enemies under 12% Health' },
          { target: 'Star Power', kind: 'disabled', what: 'Off until it comes back reworked in 19.3' },
          { target: 'Bite Marks', kind: 'buff', what: 'Tank damage multiplier', from: '30%', to: '40%' },
          { target: 'Axe Crescendo', kind: 'buff', what: 'Ability damage', from: '155/235/375/640', to: '165/250/400/680' },
          { target: '1000 Cuts', kind: 'nerf', what: 'Gold', from: '12', to: '7' },
          { target: 'Aim High', kind: 'buff', what: 'Also gives 7 gold when you buy the unlocked champion' },
          { target: 'Cheat Code', kind: 'change', what: 'Shorter codes from Stage 5, and less gold from Stage 6. Gold pays more on Stages 3 and 4, Prismatic on Stages 2 to 5' },
          { target: 'Cloning', kind: 'change', what: 'Slightly more likely to give higher-cost units' },
          { target: 'Cognitive Overload', kind: 'buff', what: 'Gold', from: '7', to: '11' },
          { target: 'Dig on This', kind: 'buff', what: 'Stat bonus', from: '150%', to: '220%' },
          { target: 'Dummify', kind: 'buff', what: 'Health gained from allies', from: '60%', to: '75%' },
          { target: 'Epoch', kind: 'buff', what: 'Rerolls', from: '2', to: '3' },
          { target: 'Epoch+', kind: 'buff', what: 'Rerolls', from: '2', to: '3' },
          { target: 'FOURcing', kind: 'buff', what: 'Health', from: '100', to: '120' },
          { target: 'Level Up!', kind: 'nerf', what: 'XP at the start', from: '10', to: '8' },
          { target: 'Mad Science', kind: 'nerf', what: 'Huge ally Attack Damage and Ability Power', from: '20%', to: '16%' },
          { target: 'Mad Science', kind: 'nerf', what: 'Tiny ally Attack Speed', from: '20%', to: '16%' },
          { target: 'Makeshift Armor I', kind: 'buff', what: 'Also applies to allies that are not champions' },
          { target: 'Makeshift Armor II', kind: 'buff', what: 'Armor and Magic Resist', from: '50', to: '55' },
          { target: 'Makeshift Armor II', kind: 'buff', what: 'Also applies to allies that are not champions' },
          { target: 'Management Track+', kind: 'buff', what: 'Gold needed to cash out', from: '25', to: '20' },
          { target: 'Pain into Passion', kind: 'change', what: 'Its gold comes in the next planning phase, not at the end of combat' },
          { target: 'Promised Protection', kind: 'nerf', what: 'Bonus Mana gained', from: '20%', to: '15%' },
          { target: 'Pyramid Scheme', kind: 'nerf', what: 'Gold stolen per combat', from: '3', to: '1' },
          { target: 'Randuin’s Omen', kind: 'buff', what: 'Armor and Magic Resist', from: '33', to: '40' },
          { target: 'Small Squad', kind: 'buff', what: 'Stat increase', from: '125%', to: '140%' },
          { target: 'Submit to the Pit', kind: 'nerf', what: 'Attack Damage and Ability Power per second', from: '3%', to: '2.5%' },
          { target: 'Weight the Worth', kind: 'change', what: 'No longer offered with Double Trouble or Star Power' },
          { target: 'Pandora’s Bench', kind: 'change', what: 'The odds of a higher star level follow the copies left in the pool; a unit without enough copies cannot be rolled' },
          { target: 'Pandora’s Box', kind: 'change', what: 'Renamed Supercombobulator' },
        ],
      },
      {
        title: 'Prismatic quests',
        type: 'augment',
        changes: [
          { target: 'True Damage Prismatic Tour', kind: 'buff', what: 'The 4-loss pattern is gone' },
          { target: 'True Damage Prismatic Tour', kind: 'buff', what: 'Lowest Health at which the augment can show', from: '50', to: '40' },
          { target: 'Ionic Spark Prismatic Tour', kind: 'nerf', what: 'The fansign hex needs a 2-star champion to sign' },
          { target: 'Ionic Spark Prismatic Tour', kind: 'buff', what: 'Wave damage', from: '595', to: '700' },
          { target: 'K/DA Prismatic Tour+', kind: 'nerf', what: 'No longer gives a Tiny Champion Duplicator' },
          { target: 'K/DA Prismatic Tour+', kind: 'buff', what: 'Free rerolls', from: '6', to: '8' },
          { target: 'Pentakill Prismatic Tour', kind: 'buff', what: 'Ghoul damage, share of max Health', from: '10%', to: '12%' },
        ],
      },
      {
        title: 'Crests and Crowns',
        type: 'augment',
        changes: [
          { target: 'Crests and Crowns', kind: 'change', what: 'Their champions go straight to the bench, or onto the board when the bench is full, where they came in an orb' },
          { target: 'Arcanist Circlet', kind: 'buff', what: 'Champions granted', from: 'Swain', to: 'Swain and Karthus' },
          { target: 'Arcanist Crown', kind: 'buff', what: 'Champions granted', from: 'Swain', to: 'Swain and Ziggs' },
          { target: 'Beach Pop Circlet', kind: 'change', what: 'Champion granted', from: 'Syndra', to: 'Renekton' },
          { target: 'Beach Pop Crown', kind: 'nerf', what: 'Item granted', from: 'Blue Buff', to: 'Tear of the Goddess' },
          { target: 'Heartsteel Circlet', kind: 'buff', what: 'Champions granted', from: 'K’Sante', to: 'K’Sante and Ezreal' },
          { target: 'Heartsteel Crown', kind: 'buff', what: 'Champions granted', from: 'K’Sante', to: 'K’Sante and Kayn' },
          { target: 'Hitmaker Circlet', kind: 'buff', what: 'Champions granted', from: 'Senna', to: 'Senna and Lucian' },
          { target: 'Hitmaker Crown', kind: 'buff', what: 'Champions granted', from: 'Senna', to: 'Senna and Lucian' },
          { target: 'Illbeats Crown', kind: 'nerf', what: 'Item granted', from: 'Spear of Shojin', to: 'B.F. Sword' },
          { target: 'Ionic Spark Crown', kind: 'buff', what: 'Champions granted', from: 'Elise', to: 'Elise and Annie' },
          { target: 'Jazz Circlet', kind: 'buff', what: 'Champions granted', from: 'Bard', to: 'Bard and a 2-star Lucian' },
          { target: 'Jazz Crown', kind: 'buff', what: 'Champions granted', from: 'Galio', to: 'Galio and Lucian' },
          { target: 'K/DA Crown', kind: 'buff', what: 'Champions granted', from: 'Neeko', to: 'Neeko and Gragas' },
          { target: 'Pentakill Circlet', kind: 'change', what: 'Champion granted', from: 'Viego', to: 'Karthus' },
          { target: 'Renegade Crown', kind: 'buff', what: 'Champions granted', from: 'Qiyana', to: '2 Qiyanas' },
          { target: 'Swiftstriker Circlet', kind: 'buff', what: 'Champions granted', from: 'Bard', to: 'Bard and a 2-star Yunara' },
          { target: 'Swiftstriker Crown', kind: 'buff', what: 'Champions granted', from: 'Bard', to: 'Bard and Jax' },
          { target: 'True Damage Circlet', kind: 'buff', what: 'Champions granted', from: 'Ekko', to: 'Ekko and Qiyana' },
        ],
      },
      {
        title: 'Double Up',
        type: 'other',
        changes: [
          { target: 'Loot', kind: 'nerf', what: 'Double Up offers less loot overall' },
          { target: 'Gift Armory', kind: 'nerf', what: 'A Greater Duplicator and 10 gold become 3 Lesser Duplicators and 10 gold; 2 Lesser Duplicators become 1 Lesser and 2 Tiny Duplicators' },
          { target: '1-cost cannon', kind: 'change', what: 'Timer', from: '3 rounds', to: '2 rounds' },
          { target: 'Cannons', kind: 'change', what: 'They fire orbs again when champions and items are sent' },
          { target: 'Unlockable champions', kind: 'change', what: 'The odds reduction for uncontested unlockable champions is adjusted' },
        ],
      },
      {
        title: 'Bug fixes',
        type: 'other',
        changes: [
          { target: 'Bug fix', kind: 'fix', what: 'Hold the Line grants its Attack Damage to the backline with a non-champion ally in the front row.' },
          { target: 'Bug fix', kind: 'fix', what: 'Ionic Spark’s Prismatic waves of fans run staggered, pick targets better and ignore 50% Magic Resist.' },
          { target: 'Bug fix', kind: 'fix', what: 'The Pentakill Prismatic quest no longer counts a kill twice when it finds a Lightbringer.' },
          { target: 'Bug fix', kind: 'fix', what: 'Hyperpop no longer misses a cashout when the trait goes off near the start of planning.' },
          { target: 'Bug fix', kind: 'fix', what: 'Mogul’s Mail and Seeker’s Armguard keep their stacks through the celebration.' },
          { target: 'Bug fix', kind: 'fix', what: 'Dashing champions rarely pick the bottom right corner hex when it would trap them.' },
          { target: 'Bug fix', kind: 'fix', what: 'Three-star Vi’s Jax summons and three-star Sona’s clones deal no player damage and take no items.' },
          { target: 'Bug fix', kind: 'fix', what: 'Good FOURtune no longer skips the unlocked champion’s guaranteed copy in a locked shop.' },
          { target: 'Bug fix', kind: 'fix', what: 'Upward Mobility grants its Health at 100 Health and leaves the XP bar alone.' },
          { target: 'Bug fix', kind: 'fix', what: 'Double Up: partner and enemy cannon cooldowns can be scouted, and Zeri, Smeech, Teemo, Rakan and his clones work when reinforcing.' },
          { target: 'Bug fix', kind: 'fix', what: 'Tooltips corrected: Braum stuns for 1 second, Radiant Crownguard has its name, Dr. Mundo’s Record Contract, several augments.' },
        ],
      },
    ],
    source: { label: 'Official 19.2 patch notes', url: PATCH_19_2_URL },
  },
  {
    // Riot added this to its 19.1 notes under "Mid-patch updates, December 2nd", and calls it the 19.1B patch there.
    id: '19-1b',
    label: '19.1b',
    title: 'A first balance pass within a day of launch',
    date: '2026-12-02',
    kind: 'mid-patch',
    summary:
      'A B-patch within a day of the launch. Riot usually waits for the meta to settle; this time it moved before the opening weekend: Collab pays out less, Seraphine, Ahri and Sona come down, Kayle and Yone go up, and seven bugs are fixed. Riot is still looking into a GPU crash on PC, graphics problems with Tactician previews and stuttering on mobile since this update.',
    groups: [
      {
        title: 'Champions',
        type: 'unit',
        changes: [
          { target: 'Seraphine', kind: 'nerf', what: '3-star Ability damage', from: '1240 AP', to: '1160 AP' },
          { target: 'Ahri', kind: 'nerf', what: 'Foxfire damage', from: '28/42 AP', to: '27/40 AP' },
          { target: 'Kayle', kind: 'buff', what: 'Bonus Ability damage per sword', from: '42/63 AP', to: '45/68 AP' },
          { target: 'Yone', kind: 'buff', what: 'Share of strikes on the primary target', from: '50%', to: '60%' },
          { target: 'Yone', kind: 'buff', what: 'Ability damage of the small strikes', from: '40/60 AD/AP', to: '42/63 AD/AP' },
          { target: 'Yone', kind: 'buff', what: 'Primary target damage', from: '185/280 AD/AP', to: '200/300 AD/AP' },
          { target: 'Sona', kind: 'nerf', what: 'K/DA Mana regeneration per 3', from: '30', to: '22' },
          { target: 'Sona', kind: 'nerf', what: 'Total Mana', from: '220', to: '240' },
        ],
      },
      {
        title: 'Traits',
        type: 'trait',
        changes: [
          { target: 'Collab', kind: 'nerf', what: 'Rewards are worth less on Stages 3, 4 and 5' },
          { target: 'Collab', kind: 'nerf', what: '3-cost rewards are less likely on Stages 3 and 4' },
        ],
      },
      {
        title: 'Bug fixes',
        type: 'other',
        changes: [
          { target: 'Bug fix', kind: 'fix', what: 'Thresh’s passive applies Captivate as it should.' },
          { target: 'Bug fix', kind: 'fix', what: 'Vayne’s empowered attacks no longer stay on screen.' },
          { target: 'Bug fix', kind: 'fix', what: 'Ghouls no longer stutter when stunned on the way to their hex.' },
          { target: 'Bug fix', kind: 'fix', what: 'The Infernal Idol gets its buff from the Deathbringer augment without a toggle.' },
          { target: 'Bug fix', kind: 'fix', what: 'Locke and Briar no longer target units that abilities cannot target.' },
          { target: 'Bug fix', kind: 'fix', what: 'Locke deals the right spell damage when he does not dash.' },
          { target: 'Bug fix', kind: 'fix', what: 'Visual effects no longer leak in several arenas.' },
          { target: 'Ionic Spark rewards', kind: 'fix', what: 'The tracker counts progress again; Riot is handling the Sparks earned while it did not.' },
        ],
      },
    ],
    source: { label: 'Official 19.1 patch notes (mid-patch update)', url: PATCH_19_1_URL },
  },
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
];

/** The note /news opens on while a set is the one shown: that set's newest, else the newest of an earlier set. */
export const homeNote = (setNumber: number): PatchNote =>
  PATCH_NOTES.find((n) => noteSet(n) === setNumber) ?? PATCH_NOTES.find((n) => noteSet(n) < setNumber) ?? PATCH_NOTES[0];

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

/** The set the calendar below belongs to: on another set the page shows no calendar instead of this one as its own. */
export const ESPORTS_SET = 19;

// The Prismatic Tour circuit, from Riot's "Compete in the Prismatic Tour!" of December 2, 2026 (events, prizes, formats)
// and Riot's schedule on competetft.com, read on December 7 (the days of the Regional Finals and of the Tactician's
// Crown, which the article leaves open). The Vegas Open's numbers are from Riot's Convergence Fest guide of December 3.
export const ESPORTS: EsportsEvent[] = [
  { name: 'TFT Vegas Open', dates: 'Dec 11–13', starts: '2026-12-11', ends: '2026-12-13', detail: 'The open-bracket LAN at Convergence Fest in Las Vegas, the first big event on Prismatic Tour: 1,024 players, three days, a $150,000 grand prize and the Tactician’s Belt.' },
  { name: 'Tactician’s Gauntlet', dates: 'Dec 11–13', starts: '2026-12-11', ends: '2026-12-13', detail: 'Online, alongside the Vegas Open and open to everyone: 32-player runs of three games for emotes, Treasure Tokens and Mythic Medallions. $15 an entry.' },
  { name: 'K/DA Cup', dates: 'Dec 18–20', starts: '2026-12-18', ends: '2026-12-20', detail: 'First TFT Pro Circuit cup of the set: the top 32 of Americas, EMEA and APAC, $30,500 per region.' },
  { name: 'Tactician’s Trials 1', dates: 'Jan 9–10, 15–17', starts: '2027-01-09', ends: '2027-01-17', detail: 'Open qualifier in Americas, EMEA and APAC over two weekends, 256 players on the first day. $12,500 per event; the top 4 reach the Regional Finals.' },
  { name: 'True Damage Cup', dates: 'Jan 22–24', starts: '2027-01-22', ends: '2027-01-24', detail: 'Second Pro Circuit cup, with paired regions facing off. $30,500 per region.' },
  { name: 'Tactician’s Trials 2', dates: 'Jan 30–31, Feb 12–14', starts: '2027-01-30', ends: '2027-02-14', detail: 'Second open qualifier, $12,500 per event.' },
  { name: 'Ionic Spark Cup', dates: 'Feb 19–21', starts: '2027-02-19', ends: '2027-02-21', detail: 'Final Pro Circuit cup of the set, $30,500 per region. The best Pro Point earner of each region goes straight to the Tactician’s Crown.' },
  { name: 'Tactician’s Trials 3', dates: 'Feb 27–28, Mar 5–7', starts: '2027-02-27', ends: '2027-03-07', detail: 'Last open qualifier, $12,500 per event. A player’s best two Trials count.' },
  { name: 'Regional Finals', dates: 'Mar 12–14, 19–21', starts: '2027-03-12', ends: '2027-03-21', detail: '64 players per region over two weekends, starting with the Play-Ins. $50,000 per region; the best qualify for the Tactician’s Crown.' },
  { name: 'Tactician’s Superbrawl', dates: 'Mar 26–28', starts: '2027-03-26', ends: '2027-03-28', detail: 'The 4v4 team tournament, for the second time. Qualification snapshot on March 22.' },
  { name: 'Tactician’s Crown', dates: 'Apr 2–4', starts: '2027-04-02', ends: '2027-04-04', detail: 'The world championship of Prismatic Tour: 40 players over three days for $470,000.' },
];

/** What a player who wants in has to know, under the list: Riot's ladder snapshots and the card that enters them. */
export const ESPORTS_NOTE =
  'To qualify from the ladder you need a Compete Card by December 21. Riot reads the ladder on eight Tuesdays, from December 22 to March 2, and the top 30 of each region earn points each time.';

export const ESPORTS_SOURCE = {
  label: 'Compete in the Prismatic Tour',
  url: 'https://teamfighttactics.leagueoflegends.com/en-us/news/esports/compete-in-the-prismatic-tour',
};

export const OFFICIAL_LINKS = [
  { label: 'TFT patch notes', url: RIOT_PATCH_NOTES_URL },
  { label: 'Set 19 overview', url: 'https://teamfighttactics.leagueoflegends.com/en-us/set-overview/tft-set-19-prismatic-tour/' },
  { label: 'Esports schedule', url: 'https://competetft.com/schedule' },
  { label: 'Patch schedule', url: 'https://support.riotgames.com/en-us/tft/events/patch-schedule-teamfight-tactics' },
  { label: 'Convergence Fest guide', url: 'https://teamfighttactics.leagueoflegends.com/en-us/news/esports/convergence-fest-everything-you-need-to-know' },
];
