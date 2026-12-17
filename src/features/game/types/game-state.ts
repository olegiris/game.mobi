import type { Difficulty, Run } from '@/features/game/types/game';

/** Everything the app remembers between launches: records, preferences, the ghost. */
export interface GameState {
  runs: Run[];
  /** Best score ever recorded on this device. 0 until the first run. */
  best: number;
  /** The difficulty the player last chose; the Play screen opens on it. */
  difficulty: Difficulty;
  sound: boolean;
  haptics: boolean;
  /** The repo's shipped score (174 by the original author) — the ghost to beat, retired
   *  from the board as soon as the player beats it. */
  ghostBeaten: boolean;

  recordRun: (run: Omit<Run, 'id' | 'wasRecord'>) => Run;
  setDifficulty: (difficulty: Difficulty) => void;
  setSound: (sound: boolean) => void;
  setHaptics: (haptics: boolean) => void;
  clearRuns: () => void;
}
