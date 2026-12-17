import { EGG_KINDS, FROST_SECONDS, FROST_SLOWDOWN, rollKind } from '@/features/game/engine/eggs';
import {
  BASKET_EASE,
  BOUNCE,
  DIFFICULTIES,
  FRICTION,
  MAX_EGGS,
  MAX_SHELVES,
  SPAWN_GAP,
  STARTING_LIVES,
  multiplierFor,
  streakMultiplierFor,
} from '@/features/game/engine/difficulty';
import type { Catch, Difficulty, Egg, EggKind, Shelf, Splash, World } from '@/features/game/types/game';

export interface Arena {
  width: number;
  height: number;
}

/** What happened during a tick, for the screen to turn into sound, haptics and particles. */
export interface TickEvents {
  caught: Catch[];
  splashes: Splash[];
  gained: number;
  /** True on the tick the speed level went up. */
  spedUp: boolean;
  /** True on the tick a frost egg took hold of the field. */
  frosted: boolean;
  /** True on the tick a heart egg gave a life back. */
  healed: boolean;
  /** The streak that just ended on a miss — 0 when no streak was running. */
  streakBroken: number;
  /** True on the tick the last egg dropped. */
  ended: boolean;
}

/**
 * Basket's vertical centre and the line an egg has missed at, in arena heights. Both sit
 * above the floating tab bar: the catch zone has to be visible, and an egg must not slide
 * away behind the glass before it counts as lost.
 */
export const BASKET_Y = 0.8;
export const FLOOR_Y = 0.88;

/** Egg height as a share of arena height (the sprite is 549×512, so slightly wide). */
const EGG_HEIGHT = 0.072;
const EGG_ASPECT = 549 / 512;

/** Gravity, in arena-heights per second². Eggs reach their top speed almost at once. */
const GRAVITY = 1.2;

/**
 * Units, all in px: an egg's `x`/`y` is its CENTRE, `vx` is a share of arena width per
 * second, `vy` is px per second and positive is DOWN. Shelves are px too. Mixing a
 * fraction into one of these (as an earlier draft did on `y`) sends eggs off the top of
 * the screen, so keep every position in px.
 */
const eggHeight = (arena: Arena) => EGG_HEIGHT * arena.height;
const eggWidth = (arena: Arena) => eggHeight(arena) * EGG_ASPECT;

const emptyEvents = (): TickEvents => ({
  caught: [],
  splashes: [],
  gained: 0,
  spedUp: false,
  frosted: false,
  healed: false,
  streakBroken: 0,
  ended: false,
});

function createEgg(id: number, x: number, kind: EggKind, above: number): Egg {
  return {
    id,
    x,
    y: -above,
    vx: (Math.random() - 0.5) * 0.3,
    vy: 0,
    kind,
    scale: EGG_KINDS[kind].scale,
  };
}

/**
 * The whole game simulation, with no React in it: eggs fall, bounce off shelves, get
 * caught or splash. The screen owns one through a ref and paints what it reports.
 *
 * Ported from the original pygame game (ball / basket / shelf / particles) with two
 * changes the phone asks for: time-based motion instead of per-frame steps, and a basket
 * that eases toward the finger rather than teleporting to it.
 */
export class GameWorld {
  readonly settings;
  world: World = { eggs: [], shelves: [] };
  score = 0;
  lives = STARTING_LIVES;
  /** Fall-speed multiplier: the eggs speed up as the score climbs. */
  multiplier = 1;
  /** Eggs caught in a row. One miss and it is back to zero. */
  streak = 0;
  /** The longest streak this run, for the result card. */
  bestStreak = 0;
  /** Coins earned this run, banked when it ends. */
  coins = 0;
  /** Seconds of frost left on the field. */
  frost = 0;
  /** Basket centre in px, easing toward `targetX`. */
  basketX = 0;
  /** Where the finger last asked the basket to go, in px. */
  targetX = 0;
  running = false;
  ended = false;

  private nextID = 1;
  private spawnTimer = 0;
  private shelfTimer = 0;

  constructor(difficulty: Difficulty, arena: Arena) {
    this.settings = DIFFICULTIES[difficulty];
    this.basketX = arena.width / 2;
    this.targetX = arena.width / 2;
  }

  /** Reset every counter and drop the first egg straight away. */
  start(arena: Arena): void {
    this.world = { eggs: [], shelves: [] };
    this.score = 0;
    this.lives = STARTING_LIVES;
    this.multiplier = 1;
    this.streak = 0;
    this.bestStreak = 0;
    this.coins = 0;
    this.frost = 0;
    this.running = true;
    this.ended = false;
    this.nextID = 1;
    // A beat before the first egg, so the run begins with the field, not a scramble.
    this.spawnTimer = 0.9;
    this.shelfTimer = 0.6;
    this.basketX = arena.width / 2;
    this.targetX = arena.width / 2;
    this.world.eggs = [createEgg(this.nextID++, arena.width / 2, 'plain', eggHeight(arena))];
  }

  stop(): void {
    this.running = false;
  }

  basketHalfWidth(arena: Arena): number {
    return (this.settings.basketWidth * arena.width) / 2;
  }

  /** Advance the simulation. `dt` is in seconds, already clamped by the caller. */
  tick(dt: number, arena: Arena): TickEvents {
    const events = emptyEvents();
    if (!this.running || this.ended) return events;

    this.frost = Math.max(0, this.frost - dt);
    this.easeBasket(dt, arena);
    this.updateShelves(dt, arena);
    this.updateEggs(dt, arena, events);
    this.updateSpawning(dt, arena);
    return events;
  }

  private easeBasket(dt: number, arena: Arena): void {
    const half = this.basketHalfWidth(arena);
    const clamped = Math.min(Math.max(this.targetX, half), arena.width - half);
    const t = 1 - Math.pow(1 - BASKET_EASE, Math.min(dt, 0.05) * 60);
    this.basketX += (clamped - this.basketX) * t;
  }

  private updateShelves(dt: number, arena: Arena): void {
    this.shelfTimer -= dt;
    if (this.shelfTimer > 0) return;
    this.shelfTimer = 1 / this.settings.shelfRate;

    if (this.world.shelves.length >= MAX_SHELVES) return;
    if (Math.random() > 0.55) return;

    const width = (0.16 + Math.random() * 0.18) * arena.width;
    const shelf: Shelf = {
      id: this.nextID++,
      x: Math.random() * (arena.width - width),
      y: (0.22 + Math.random() * 0.26) * arena.height,
      width,
    };
    this.world.shelves = [...this.world.shelves, shelf];
  }

  private updateEggs(dt: number, arena: Arena, events: TickEvents): void {
    const height = eggHeight(arena);
    const width = eggWidth(arena);
    const basketTop = BASKET_Y * arena.height;
    const basketHalf = this.basketHalfWidth(arena);
    // Frost slows every egg on the field, including the ones already in the air.
    const slow = this.frost > 0 ? FROST_SLOWDOWN : 1;
    const topSpeed = ((this.settings.speed * this.multiplier * slow) / 0.94) * arena.height;

    const kept: Egg[] = [];

    for (const egg of this.world.eggs) {
      const prevBottom = egg.y + height / 2;
      let x = egg.x + egg.vx * arena.width * dt;
      let vy = Math.min(topSpeed, egg.vy + GRAVITY * arena.height * dt);
      let y = egg.y + vy * dt;
      let vx = egg.vx;

      if (x - width / 2 < 0) {
        x = width / 2;
        vx = Math.abs(vx);
      } else if (x + width / 2 > arena.width) {
        x = arena.width - width / 2;
        vx = -Math.abs(vx);
      }

      const shelf = this.shelfUnder(prevBottom, y, x, width, height, vy);
      if (shelf) {
        // Landed on a shelf: bounce back up, lose sideways energy, and the shelf gives way.
        this.world.shelves = this.world.shelves.filter((s) => s.id !== shelf.id);
        kept.push({ ...egg, x, y: shelf.y - height / 2, vx: vx * FRICTION, vy: -Math.abs(vy) * BOUNCE });
        continue;
      }

      const bottom = y + height / 2;
      const overBasket = Math.abs(x - this.basketX) < basketHalf - width * 0.12;
      const reachedBasket = bottom >= basketTop && prevBottom <= basketTop + height * 0.6;

      if (reachedBasket && overBasket) {
        // A rotten egg is the one catch you regret: a life, the streak, and a red X where
        // it landed. It still leaves the field, so it cannot be "caught" twice.
        if (egg.kind === 'rotten') {
          this.lives -= 1;
          events.streakBroken = this.streak;
          this.streak = 0;
          events.splashes.push({ id: this.nextID++, x, y: basketTop });
          this.spawnTimer = SPAWN_GAP;
          if (this.lives <= 0) {
            this.ended = true;
            this.running = false;
            events.ended = true;
          }
          continue;
        }

        // The streak is counted first, so the egg that completes a run of three is the
        // first one paid at the new multiplier: a reward you can feel as it happens.
        const before = streakMultiplierFor(this.streak);
        this.streak += 1;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        const streakMultiplier = streakMultiplierFor(this.streak);
        const spec = EGG_KINDS[egg.kind];
        const value = spec.points * streakMultiplier;
        const coins = spec.coins * streakMultiplier;
        let healed = false;

        if (egg.kind === 'frost') this.frost = FROST_SECONDS;
        if (egg.kind === 'heart' && this.lives < STARTING_LIVES) {
          this.lives += 1;
          healed = true;
          events.healed = true;
        }

        this.score += value;
        this.coins += coins;
        events.gained += value;
        if (egg.kind === 'frost') events.frosted = true;
        events.caught.push({
          id: this.nextID++,
          x,
          y: basketTop,
          value,
          coins,
          kind: egg.kind,
          healed,
          streak: this.streak,
          streakUp: streakMultiplier > before,
        });
        const next = multiplierFor(this.score, this.settings);
        if (next > this.multiplier + 0.001) {
          this.multiplier = next;
          events.spedUp = true;
        }
        this.spawnTimer = SPAWN_GAP;
        continue;
      }

      if (bottom > FLOOR_Y * arena.height) {
        this.lives -= 1;
        events.splashes.push({ id: this.nextID++, x });
        events.streakBroken = this.streak;
        this.streak = 0;
        this.spawnTimer = SPAWN_GAP;
        if (this.lives <= 0) {
          this.ended = true;
          this.running = false;
          events.ended = true;
        }
        continue;
      }

      kept.push({ ...egg, x, y, vx, vy });
    }

    this.world.eggs = kept;
  }

  /** A shelf whose top face the egg crossed downward this tick, with horizontal overlap. */
  private shelfUnder(
    prevBottom: number,
    y: number,
    x: number,
    width: number,
    height: number,
    vy: number,
  ): Shelf | null {
    if (vy <= 0) return null;
    const bottom = y + height / 2;
    return (
      this.world.shelves.find(
        (shelf) =>
          bottom >= shelf.y &&
          prevBottom <= shelf.y + height * 0.45 &&
          x + width * 0.3 > shelf.x &&
          x - width * 0.3 < shelf.x + shelf.width,
      ) ?? null
    );
  }

  private updateSpawning(dt: number, arena: Arena): void {
    if (this.ended) return;
    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) return;
    if (this.world.eggs.length >= MAX_EGGS) return;

    const height = eggHeight(arena);
    const width = eggWidth(arena);
    const x = width + Math.random() * (arena.width - width * 2);
    this.world.eggs = [...this.world.eggs, createEgg(this.nextID++, x, rollKind(), height)];
    this.spawnTimer = SPAWN_GAP;
  }
}
