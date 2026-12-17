import { SET19_BANDS, SET19_CHAMPIONS, SET19_CLASSES, SET19_EMBLEMS, SET19_SOLO, set19Row } from './set19';

/* ── A set as Riot revealed it, for the catalog ──────────────────────────────────────────────────
   CommunityDragon read TFT's data from the League client. TFT left that client with patch 18.6 (November 2026), and
   CommunityDragon's TFT file has stood still since: it will not get Set 19. Riot's own Data Dragon carries the new
   set's ids, names, costs and pictures, but not which traits a champion has or where a trait's breakpoints are. Those
   come from here: the roster written down from Riot's reveal (content/set19.ts). lib/static/ddragon.ts puts the two
   together. */

export interface RosterChampion {
  name: string;
  cost: number;
  traits: string[];
  /** The id the game uses, when it is known: it is not always the name ("DA_Nunu19" is Nunu & Willump). */
  id?: string;
  /** Where the champion stands, 0 (front row) to 3 (back row), when Riot's files have no range to tell. */
  row?: 0 | 1 | 2 | 3;
}
export interface RosterTrait {
  name: string;
  /** Units (or, where the trait counts something else, that number) at each breakpoint; [1] for a one-champion trait. */
  breakpoints: number[];
  /** The id the game uses, when it is known ("da_mosher19" is Slayer). */
  id?: string;
}
export interface RosterEmblem {
  /** The trait the emblem grants, by its name. */
  trait: string;
  /** What it is built with: a Spatula or a Frying Pan, and one component. */
  with: 'Spatula' | 'Frying Pan';
  component: string;
}
export interface Roster {
  set: number;
  champions: RosterChampion[];
  traits: RosterTrait[];
  /** The emblems that can be built, with their recipes; the set's other emblems only drop. */
  emblems?: RosterEmblem[];
}

const ROSTERS: Record<number, Roster> = {
  19: {
    set: 19,
    champions: SET19_CHAMPIONS.map(({ name, cost, traits, id }) => ({ name, cost, traits: [...traits], id, row: set19Row({ name, traits }) })),
    traits: [
      ...[...SET19_BANDS, ...SET19_CLASSES].map(({ name, breakpoints, id }) => ({ name, breakpoints: [...breakpoints], id })),
      ...SET19_SOLO.map(({ trait, id }) => ({ name: trait, breakpoints: [1], id })),
    ],
    emblems: SET19_EMBLEMS.map((e) => ({ ...e })),
  },
};

/** The revealed roster of a set, when the site has one. */
export const rosterFor = (set: number): Roster | undefined => ROSTERS[set];
