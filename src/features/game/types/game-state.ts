import type { Difficulty, EggSkinID, Language, Run, SkinID } from '@/features/game/types/game';

/** Everything the app remembers between launches: records, preferences, the ghost, the coin bank. */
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

  /** Coins in the bank — earned by catching eggs, spent in the basket shop. */
  coins: number;
  /** Coins earned across every run, for the total on the Scores screen. */
  coinsEarned: number;
  /** Skin ids bought. The wicker basket is free and never appears here. */
  ownedSkins: SkinID[];
  /** The basket the run uses. */
  skin: SkinID;
  /** Egg skins bought. Classic is free and never appears here. */
  ownedEggs: EggSkinID[];
  /** The shell the plain eggs wear. */
  eggSkin: EggSkinID;

  /** The app's language. Defaults to the phone's own language on first launch. */
  language: Language;

  recordRun: (run: Omit<Run, 'id' | 'wasRecord'>) => Run;
  /** Put a run's coins into the bank. */
  earnCoins: (amount: number) => void;
  /** Buy and wear a basket skin. Returns false when the bank does not cover it. */
  buySkin: (id: SkinID) => boolean;
  setSkin: (id: SkinID) => void;
  /** Buy and wear an egg skin. Returns false when the bank does not cover it. */
  buyEggSkin: (id: EggSkinID) => boolean;
  setEggSkin: (id: EggSkinID) => void;
  setLanguage: (language: Language) => void;
  setDifficulty: (difficulty: Difficulty) => void;
  setSound: (sound: boolean) => void;
  setHaptics: (haptics: boolean) => void;
  clearRuns: () => void;
}
