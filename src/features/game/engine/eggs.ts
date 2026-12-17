import type { EggKind } from '@/features/game/types/game';

/** How one kind of egg reads on the field and what it pays. */
export interface EggKindSpec {
  kind: EggKind;
  /** The word the HUD and the burst use, e.g. "Frost". */
  label: string;
  /** This kind's share of spawns. They do not have to add up to anything. */
  chance: number;
  /** Points before the streak multiplier. */
  points: number;
  /** Coins before the streak bonus. */
  coins: number;
  /** Drawn at this scale of a whole egg. */
  scale: number;
}

/**
 * The egg roster. Plain and golden are the original game's; frost, heart and rotten were
 * added so a run has decisions in it: a frost egg is worth chasing when the field is
 * crowded, a heart is worth chasing when you are down to one, and a rotten egg is the one
 * thing you must NOT catch.
 */
export const EGG_KINDS: Record<EggKind, EggKindSpec> = {
  plain: { kind: 'plain', label: 'Egg', chance: 0.68, points: 1, coins: 1, scale: 1 },
  golden: { kind: 'golden', label: 'Golden', chance: 0.12, points: 3, coins: 5, scale: 0.9 },
  frost: { kind: 'frost', label: 'Frost', chance: 0.05, points: 1, coins: 3, scale: 1 },
  heart: { kind: 'heart', label: 'Heart', chance: 0.05, points: 1, coins: 3, scale: 1 },
  rotten: { kind: 'rotten', label: 'Rotten', chance: 0.1, points: 0, coins: 0, scale: 1 },
};

/** Every kind, in the order the sprite layers are indexed by. */
export const KIND_ORDER: readonly EggKind[] = ['plain', 'golden', 'frost', 'heart', 'rotten'];

/** The shared-value index of a kind, so a sprite can switch art without a React render. */
export function kindIndex(kind: EggKind): number {
  return KIND_ORDER.indexOf(kind);
}

/** Roll the kind of the next egg. */
export function rollKind(): EggKind {
  const roll = Math.random();
  let edge = 0;
  for (const kind of KIND_ORDER) {
    edge += EGG_KINDS[kind].chance;
    if (roll < edge) return kind;
  }
  return 'plain';
}

/** How long a frost egg slows the field, and how slow it makes it. */
export const FROST_SECONDS = 5;
export const FROST_SLOWDOWN = 0.55;
