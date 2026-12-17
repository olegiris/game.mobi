import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_EGG_SKIN, EGG_SKINS } from '@/features/game/engine/egg-skins';
import { DEFAULT_SKIN, SKINS } from '@/features/game/engine/skins';
import type { GameState } from '@/features/game/types/game-state';
import { zustandStorage } from '@/lib/storage';
import { detectLanguage } from '@/features/game/i18n/detect-language';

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
      coins: 0,
      coinsEarned: 0,
      ownedSkins: [],
      skin: DEFAULT_SKIN,
      ownedEggs: [],
      eggSkin: DEFAULT_EGG_SKIN,
      language: detectLanguage(),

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

      earnCoins: (amount) =>
        set((state) =>
          amount <= 0
            ? state
            : { coins: state.coins + amount, coinsEarned: state.coinsEarned + amount },
        ),

      buySkin: (id) => {
        const { coins, ownedSkins } = get();
        const skin = SKINS.find((entry) => entry.id === id);
        if (!skin || ownedSkins.includes(id)) return false;
        if (coins < skin.price) return false;
        set((state) => ({
          coins: state.coins - skin.price,
          ownedSkins: [...state.ownedSkins, id],
          skin: id,
        }));
        return true;
      },

      setSkin: (skin) =>
        set((state) =>
          state.ownedSkins.includes(skin) || skin === DEFAULT_SKIN ? { skin } : state,
        ),

      buyEggSkin: (id) => {
        const { coins, ownedEggs } = get();
        const skin = EGG_SKINS.find((entry) => entry.id === id);
        if (!skin || ownedEggs.includes(id)) return false;
        if (coins < skin.price) return false;
        set((state) => ({
          coins: state.coins - skin.price,
          ownedEggs: [...state.ownedEggs, id],
          eggSkin: id,
        }));
        return true;
      },

      setEggSkin: (eggSkin) =>
        set((state) =>
          state.ownedEggs.includes(eggSkin) || eggSkin === DEFAULT_EGG_SKIN
            ? { eggSkin }
            : state,
        ),

      setLanguage: (language) => set({ language }),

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
      partialize: ({
        runs,
        best,
        difficulty,
        sound,
        haptics,
        ghostBeaten,
        coins,
        coinsEarned,
        ownedSkins,
        skin,
        ownedEggs,
        eggSkin,
        language,
      }) => ({
        runs,
        best,
        difficulty,
        sound,
        haptics,
        ghostBeaten,
        coins,
        coinsEarned,
        ownedSkins,
        skin,
        ownedEggs,
        eggSkin,
        language,
      }),
    },
  ),
);
