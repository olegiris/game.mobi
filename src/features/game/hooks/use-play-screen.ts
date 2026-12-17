import { useEffect, useRef, useState } from 'react';
import { type SharedValue, useSharedValue } from 'react-native-reanimated';
import { Presets } from 'react-native-pulsar';

import { DIFFICULTIES, STARTING_LIVES, STREAK_VISIBLE } from '@/features/game/engine/difficulty';
import { kindIndex } from '@/features/game/engine/eggs';
import { BASKET_Y, GameWorld } from '@/features/game/engine/world';
import { useGameSound } from '@/features/game/hooks/use-game-sound';
import { useGameStore } from '@/features/game/store/game-store';
import type { Catch, Difficulty, Phase, Splash } from '@/features/game/types/game';

export interface EggSlot {
  x: SharedValue<number>;
  y: SharedValue<number>;
  scale: SharedValue<number>;
  opacity: SharedValue<number>;
  /** Index into KIND_ORDER/EGG_ART — which sprite this egg is. */
  kind: SharedValue<number>;
  tilt: SharedValue<number>;
}

export interface ShelfSlot {
  x: SharedValue<number>;
  y: SharedValue<number>;
  width: SharedValue<number>;
  opacity: SharedValue<number>;
}

/** One egg sprite's shared values. Called a fixed number of times per render. */
function useEggSlot(): EggSlot {
  return {
    x: useSharedValue(-999),
    y: useSharedValue(-999),
    scale: useSharedValue(1),
    opacity: useSharedValue(0),
    kind: useSharedValue(0),
    tilt: useSharedValue(0),
  };
}

function useShelfSlot(): ShelfSlot {
  return {
    x: useSharedValue(-999),
    y: useSharedValue(-999),
    width: useSharedValue(0),
    opacity: useSharedValue(0),
  };
}

/** How long a catch's shards and its +N stay on screen after the catch. */
export const CATCH_LIFETIME = 620;

/** How long the HUD keeps saying a streak was dropped. */
const BROKEN_NOTICE = 1400;

/**
 * The Play screen's brain: the simulation loop, the shared values every sprite reads, the
 * catch effects, and the scoreboard write when a run ends. The loop lives in a ref-based
 * rAF so that React never re-renders per frame — only when the score, lives or phase
 * actually change.
 */
export function usePlayScreen() {
  const difficulty = useGameStore((state) => state.difficulty);
  const setDifficulty = useGameStore((state) => state.setDifficulty);
  const best = useGameStore((state) => state.best);
  const ghostBeaten = useGameStore((state) => state.ghostBeaten);
  const recordRun = useGameStore((state) => state.recordRun);
  const earnCoins = useGameStore((state) => state.earnCoins);
  const hapticsOn = useGameStore((state) => state.haptics);
  const playSound = useGameSound();

  const [phase, setPhase] = useState<Phase>('idle');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(STARTING_LIVES);
  const [multiplier, setMultiplier] = useState(1);
  const [streak, setStreak] = useState(0);
  /** Seconds of frost still on the field, for the HUD's snowflake countdown. */
  const [frost, setFrost] = useState(0);
  /** Coins caught this run, shown live in the HUD and banked when the run ends. */
  const [runCoins, setRunCoins] = useState(0);
  /** The streak a recent miss just wiped out, for the HUD's short notice. */
  const [broken, setBroken] = useState<{ streak: number; key: number } | null>(null);
  const [catches, setCatches] = useState<Catch[]>([]);
  const [splashes, setSplashes] = useState<Splash[]>([]);
  const [result, setResult] = useState<{
    score: number;
    record: boolean;
    best: number;
    bestStreak: number;
    coins: number;
  } | null>(null);
  const [arena, setArenaState] = useState({ width: 0, height: 0 });

  const world = useRef<GameWorld | null>(null);
  const frame = useRef<number | null>(null);
  const lastTime = useRef(0);
  const phaseRef = useRef<Phase>('idle');
  const frozenRef = useRef(0);
  const arenaRef = useRef(arena);
  const soundRef = useRef(playSound);
  const hapticsRef = useRef(hapticsOn);
  const storeRef = useRef({ difficulty, recordRun, earnCoins });

  phaseRef.current = phase;
  arenaRef.current = arena;
  soundRef.current = playSound;
  hapticsRef.current = hapticsOn;
  storeRef.current = { difficulty, recordRun, earnCoins };

  const basketX = useSharedValue(0);
  const basketWidth = useSharedValue(120);
  const pointerX = useSharedValue(0);
  const egg1 = useEggSlot();
  const egg2 = useEggSlot();
  const egg3 = useEggSlot();
  const shelf1 = useShelfSlot();
  const shelf2 = useShelfSlot();
  const shelf3 = useShelfSlot();
  const shelf4 = useShelfSlot();
  const eggSlots = [egg1, egg2, egg3];
  const shelfSlots = [shelf1, shelf2, shelf3, shelf4];

  const stopLoop = () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  };

  const paint = () => {
    const game = world.current;
    if (!game) return;
    const { eggs, shelves } = game.world;

    eggSlots.forEach((slot, i) => {
      const egg = eggs[i];
      if (!egg) {
        slot.opacity.set(0);
        return;
      }
      slot.x.set(egg.x);
      slot.y.set(egg.y);
      slot.scale.set(egg.scale);
      slot.kind.set(kindIndex(egg.kind));
      slot.tilt.set(egg.vx * 14);
      slot.opacity.set(1);
    });

    shelfSlots.forEach((slot, i) => {
      const shelf = shelves[i];
      if (!shelf) {
        slot.opacity.set(0);
        return;
      }
      slot.x.set(shelf.x);
      slot.y.set(shelf.y);
      slot.width.set(shelf.width);
      slot.opacity.set(1);
    });

    basketX.set(game.basketX);
    basketWidth.set(game.basketHalfWidth(arenaRef.current) * 2);
  };

  const loopRef = useRef<(time: number) => void>(() => {});

  const finish = (finalScore: number, finalStreak: number, finalCoins: number) => {
    stopLoop();
    const { difficulty: diff, recordRun: record, earnCoins: bank } = storeRef.current;
    const entry = record({ score: finalScore, difficulty: diff, endedAt: Date.now() });
    bank(finalCoins);
    setResult({
      score: finalScore,
      record: entry.wasRecord,
      best: Math.max(entry.score, best),
      bestStreak: finalStreak,
      coins: finalCoins,
    });
    setPhase('over');
    setScore(finalScore);
    if (hapticsRef.current) Presets.System.notificationWarning();
    soundRef.current('over');
  };

  const loop = (time: number) => {
    const game = world.current;
    if (!game || phaseRef.current !== 'playing') {
      frame.current = null;
      return;
    }
    const dt = lastTime.current === 0 ? 1 / 60 : Math.min(0.05, (time - lastTime.current) / 1000);
    lastTime.current = time;

    game.targetX = pointerX.get();
    const events = game.tick(dt, arenaRef.current);
    paint();

    if (events.gained > 0 || events.splashes.length > 0) {
      setScore(game.score);
      setLives(game.lives);
      setMultiplier(game.multiplier);
      setStreak(game.streak);
      setRunCoins(game.coins);
    }

    // The frost wants a countdown in the HUD, which only changes about once a second —
    // round it so React does not re-render on every frame of the thaw.
    const frostLeft = Math.ceil(game.frost);
    if (frostLeft !== frozenRef.current) {
      frozenRef.current = frostLeft;
      setFrost(frostLeft);
    }

    if (events.caught.length > 0) {
      const caught = events.caught;
      setCatches((current) => [...current, ...caught]);
      const last = caught[caught.length - 1];
      if (hapticsRef.current) {
        if (last.kind === 'golden' || last.kind === 'heart')
          Presets.System.notificationSuccess();
        else Presets.System.impactMedium();
      }
      soundRef.current(last.kind === 'golden' ? 'golden' : 'catch');
      // A streak that just paid more gets the little rise under the catch sound.
      if (caught.some((c) => c.streakUp)) soundRef.current('speedup');
      setTimeout(() => {
        const ids = new Set(caught.map((c) => c.id));
        setCatches((current) => current.filter((c) => !ids.has(c.id)));
      }, CATCH_LIFETIME);
    }

    if (events.splashes.length > 0) {
      const missed = events.splashes;
      setSplashes((current) => [...current, ...missed]);
      if (hapticsRef.current) Presets.System.notificationError();
      soundRef.current('miss');
      // Dropping an egg in the middle of a streak is the bigger loss: it says so.
      if (events.streakBroken >= STREAK_VISIBLE) {
        const notice = { streak: events.streakBroken, key: Date.now() };
        setBroken(notice);
        setTimeout(
          () => setBroken((current) => (current === notice ? null : current)),
          BROKEN_NOTICE,
        );
      }
      setTimeout(() => {
        const ids = new Set(missed.map((s) => s.id));
        setSplashes((current) => current.filter((s) => !ids.has(s.id)));
      }, CATCH_LIFETIME);
    }

    if (events.frosted) soundRef.current('speedup');
    if (events.spedUp) soundRef.current('speedup');

    if (events.ended) {
      finish(game.score, game.bestStreak, game.coins);
      return;
    }

    frame.current = requestAnimationFrame((next) => loopRef.current(next));
  };
  loopRef.current = loop;

  const start = (next: Difficulty = storeRef.current.difficulty) => {
    const { width, height } = arenaRef.current;
    if (!width || !height) return;
    setDifficulty(next);
    const game = new GameWorld(next, arenaRef.current);
    game.start(arenaRef.current);
    world.current = game;
    pointerX.set(game.basketX);
    lastTime.current = 0;
    setScore(0);
    setLives(STARTING_LIVES);
    setMultiplier(1);
    setStreak(0);
    setBroken(null);
    setFrost(0);
    setRunCoins(0);
    frozenRef.current = 0;
    setResult(null);
    setCatches([]);
    setSplashes([]);
    stopLoop();
    paint();
    phaseRef.current = 'playing';
    setPhase('playing');
    frame.current = requestAnimationFrame((time) => loopRef.current(time));
  };

  const pause = () => {
    if (phaseRef.current !== 'playing') return;
    stopLoop();
    phaseRef.current = 'paused';
    setPhase('paused');
  };

  const resume = () => {
    if (phaseRef.current !== 'paused') return;
    lastTime.current = 0;
    phaseRef.current = 'playing';
    setPhase('playing');
    stopLoop();
    frame.current = requestAnimationFrame((time) => loopRef.current(time));
  };

  // Ending a run from the pause sheet is still a run: it pays its coins and shows the
  // result card, rather than throwing away what was earned.
  const endRun = () => {
    const game = world.current;
    if (!game) {
      quit();
      return;
    }
    phaseRef.current = 'paused';
    finish(game.score, game.bestStreak, game.coins);
  };

  const quit = () => {
    stopLoop();
    world.current = null;
    // Clear the field's leftovers so the idle screen shows an empty field, not the
    // half-fallen eggs of the run that just ended.
    eggSlots.forEach((slot) => slot.opacity.set(0));
    shelfSlots.forEach((slot) => slot.opacity.set(0));
    phaseRef.current = 'idle';
    setPhase('idle');
    setResult(null);
  };

  const setArena = (next: { width: number; height: number }) => {
    arenaRef.current = next;
    setArenaState(next);
    // Before the first run the basket has no world to sit in: park it centred so the idle
    // field shows it waiting rather than jammed against the left edge.
    if (world.current) return;
    const settings = DIFFICULTIES[storeRef.current.difficulty];
    basketX.set(next.width / 2);
    basketWidth.set(next.width * settings.basketWidth);
  };

  useEffect(() => () => stopLoop(), []);

  return {
    phase,
    score,
    lives,
    multiplier,
    streak,
    broken,
    frost,
    runCoins,
    best,
    ghostBeaten,
    difficulty,
    catches,
    splashes,
    result,
    arena,
    setArena,
    basketX,
    basketWidth,
    basketTop: BASKET_Y * arena.height,
    pointerX,
    eggSlots,
    shelfSlots,
    chooseDifficulty: setDifficulty,
    start,
    pause,
    resume,
    endRun,
    quit,
  };
}
