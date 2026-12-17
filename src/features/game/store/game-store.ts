import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { GameState } from '@/features/game/types/game-state';
import { zustandStorage } from '@/lib/storage';

/** Runs kept on the scoreboard. The board is a recent tally, not an endless log. */
const KEEP_RUNS = 40;

/** The best score in the repository's own scores.db, set by the game's original author.
 *  It ships as the ghost — the number to beat — so the first run starts with a target. */
const SHIPPED_BEST = 174;

/**
 * The game's records and preferences. Persisted through MMKV, so the scoreboard, the best
 * score and the chosen difficulty are all there after a relaunch.
 */
export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      runs: [],
      best: SHIPPED_BEST,
      difficulty: 'medium',
      sound: true,
      haptics: true,
      ghostBeaten: false,

      recordRun: (run) => {
        const previousBest = get().best;
        const wasRecord = run.score > previousBest;
        const entry = {
          ...run,
          id: `${run.endedAt}-${Math.random().toString(36).slice(2, 8)}`,
          wasRecord,
        };
        set((state) => ({
          runs: [entry, ...state.runs].slice(0, KEEP_RUNS),
          best: wasRecord ? run.score : state.best,
          ghostBeaten: state.ghostBeaten || wasRecord,
        }));
        return entry;
      },

      setDifficulty: (difficulty) => set({ difficulty }),
      setSound: (sound) => set({ sound }),
      setHaptics: (haptics) => set({ haptics }),
      clearRuns: () =>
        set((state) => ({
          runs: [],
          best: state.ghostBeaten ? state.best : SHIPPED_BEST,
          ghostBeaten: state.ghostBeaten,
        })),
    }),
    {
      name: 'game',
      storage: createJSONStorage(() => zustandStorage),
      partialize: ({ runs, best, difficulty, sound, haptics, ghostBeaten }) => ({
        runs,
        best,
        difficulty,
        sound,
        haptics,
        ghostBeaten,
      }),
    },
  ),
);
