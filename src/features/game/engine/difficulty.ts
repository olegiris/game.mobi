import type { Difficulty, DifficultySettings } from '@/features/game/types/game';

/**
 * The three difficulties from the original game (Легкий / Средний / Сложный). The pygame
 * version expressed these as screen-relative pixel speeds and a per-frame spawn chance;
 * here they are seconds-based so the game plays identically at any frame rate.
 *
 * Speeds are in arena-heights per second, so "medium" crosses the screen in about 2s.
 */
export const DIFFICULTIES: Record<Difficulty, DifficultySettings> = {
  easy: {
    label: 'Easy',
    speed: 0.3,
    basketWidth: 0.3,
    shelfRate: 0.1,
    climbEvery: 12,
  },
  medium: {
    label: 'Medium',
    speed: 0.42,
    basketWidth: 0.225,
    shelfRate: 0.2,
    climbEvery: 10,
  },
  hard: {
    label: 'Hard',
    speed: 0.55,
    basketWidth: 0.16,
    shelfRate: 0.3,
    climbEvery: 8,
  },
};

export const DIFFICULTY_ORDER: readonly Difficulty[] = ['easy', 'medium', 'hard'];

/** Every finished run starts with three lives, as it always has. */
export const STARTING_LIVES = 3;

/** Speed multiplier gained per `climbEvery` points, matching the original's ×1.1 steps. */
export const SPEED_STEP = 0.1;

/** Hard cap on the multiplier, so a great run still has a shape. */
export const MAX_MULTIPLIER = 2.2;

/** Eggs on screen at once, and the pause between spawns (seconds). A phone is not a
 *  desktop window: two eggs at a time, spaced far enough that a miss is a single mistake
 *  you can answer, not three at once. */
export const MAX_EGGS = 2;
export const SPAWN_GAP = 1.8;

/** Shelves on screen at once. */
export const MAX_SHELVES = 4;

/** A golden egg appears on roughly this share of spawns. */
export const GOLDEN_CHANCE = 0.12;
export const GOLDEN_VALUE = 3;

/** Bounce restitution off a shelf, and horizontal friction, from the original. */
export const BOUNCE = 0.7;
export const FRICTION = 0.98;

/** How much the basket lags the finger (0 = instant, 1 = frozen), for a weighted feel. */
export const BASKET_EASE = 0.34;

/** Points to multiplier, e.g. 23 points on medium → 1 + 2×0.1 = 1.2. */
export function multiplierFor(score: number, settings: DifficultySettings): number {
  const steps = Math.floor(score / settings.climbEvery);
  return Math.min(MAX_MULTIPLIER, 1 + steps * SPEED_STEP);
}

/** A catch streak doubles the catch's points every this many eggs in a row. */
export const STREAK_STEP = 3;

/** The streak's cap: twelve catches in a row and every egg is worth five. */
export const MAX_STREAK_MULTIPLIER = 5;

/** The streak shown in the HUD from this count up — one is a fluke, two is a streak. */
export const STREAK_VISIBLE = 2;

/** Streak to points multiplier: 3 catches in a row → ×2, 6 → ×3, 12 → ×5 (capped). */
export function streakMultiplierFor(streak: number): number {
  return Math.min(MAX_STREAK_MULTIPLIER, 1 + Math.floor(streak / STREAK_STEP));
}
