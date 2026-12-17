/** Difficulty levels carried over from the original game: easy / medium / hard. */
export type Difficulty = 'easy' | 'medium' | 'hard';

/** One finished run, as it appears on the scoreboard. */
export interface Run {
  id: string;
  /** Points caught, 3 per golden egg. */
  score: number;
  difficulty: Difficulty;
  /** Milliseconds since epoch, when the run ended. */
  endedAt: number;
  /** Personal best at the moment it finished — true if this run beat the previous best. */
  wasRecord: boolean;
}

/** Theme-independent physics for one difficulty. */
export interface DifficultySettings {
  /** Starting fall speed, in arena-heights per second. */
  speed: number;
  /** Basket width as a fraction of arena width. */
  basketWidth: number;
  /** Chance per second of a shelf spawning. */
  shelfRate: number;
  /** Points needed to reach the run's best possible multiplier. */
  climbEvery: number;
}

export type Phase = 'idle' | 'playing' | 'paused' | 'over';

/**
 * What an egg is. `plain` and `golden` are the original two; the others were added with
 * coins and skins to give a run something to read at a glance:
 *  - `frost`  — catching it slows every egg for a few seconds.
 *  - `heart`  — catching it gives a life back.
 *  - `rotten` — catching it COSTS a life and breaks the streak. Let it fall.
 */
export type EggKind = 'plain' | 'golden' | 'frost' | 'heart' | 'rotten';

/** A basket skin's identity. The colours live in the skin catalog. */
export type SkinID = 'wicker' | 'ink' | 'moss' | 'ember' | 'shell' | 'yolk';

/**
 * An egg skin's identity: the shell the plain egg wears. The special eggs (golden, frost,
 * heart, rotten) never take a skin — their look is what tells the player how to treat them.
 */
export type EggSkinID = 'classic' | 'speckled' | 'ink' | 'mint' | 'blossom';

/** The app's language. */
export type Language = 'en' | 'ru';

/** A falling egg. `id` is stable for its lifetime; positions are arena fractions. */
export interface Egg {
  id: number;
  /** Horizontal centre, 0..1 of arena width. */
  x: number;
  /** Vertical centre, 0..1 of arena height. */
  y: number;
  /** Relative size, 1 = normal. Golden eggs are slightly smaller and worth 3. */
  scale: number;
  kind: EggKind;
  /** Horizontal drift in arena widths per second. */
  vx: number;
  /** Vertical velocity in arena heights per second; negative means falling. */
  vy: number;
}

/** A shelf an egg can bounce off. */
export interface Shelf {
  id: number;
  /** Left edge, 0..1. */
  x: number;
  /** Vertical centre, 0..1. */
  y: number;
  /** Width, 0..1 of arena width. */
  width: number;
}

/** An egg that just met the basket — drives the shard burst and the floating +N. */
export interface Catch {
  id: number;
  x: number;
  y: number;
  /** Points this catch actually paid, streak bonus included. */
  value: number;
  /** Coins this catch paid into the bank. */
  coins: number;
  /** Which egg it was — decides the burst's colour and what floats up from it. */
  kind: EggKind;
  /** A life came back with this catch. */
  healed: boolean;
  /** Eggs caught in a row when it landed — 1 for the first of a run. */
  streak: number;
  /** True when this catch pushed the streak to a new points multiplier. */
  streakUp: boolean;
}

/** A life lost at this point — drives the floor splash, or the red X on a rotten catch. */
export interface Splash {
  id: number;
  x: number;
  /** Where it happened, when it was not the floor. */
  y?: number;
}

/** The full snapshot the renderer draws. Lives, score and speed are separate store state. */
export interface World {
  eggs: Egg[];
  shelves: Shelf[];
}
