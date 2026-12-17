import { useAudioPlayer } from 'expo-audio';
import { useCallback } from 'react';

import { useGameStore } from '@/features/game/store/game-store';

export type SoundName = 'catch' | 'golden' | 'miss' | 'speedup' | 'over';

const SOURCES = {
  catch: require('@/assets/sounds/catch.wav'),
  golden: require('@/assets/sounds/golden.wav'),
  miss: require('@/assets/sounds/miss.wav'),
  speedup: require('@/assets/sounds/speedup.wav'),
  over: require('@/assets/sounds/over.wav'),
};

/**
 * The game's five sounds, each on its own player so overlapping catches never cut each
 * other off. Playback rewinds before it starts, so a quick second catch sounds again.
 * Respects the sound switch in Rules.
 */
export function useGameSound() {
  const catchPlayer = useAudioPlayer(SOURCES.catch);
  const goldenPlayer = useAudioPlayer(SOURCES.golden);
  const missPlayer = useAudioPlayer(SOURCES.miss);
  const speedupPlayer = useAudioPlayer(SOURCES.speedup);
  const overPlayer = useAudioPlayer(SOURCES.over);
  const soundOn = useGameStore((state) => state.sound);

  const play = useCallback(
    (name: SoundName) => {
      if (!soundOn) return;
      const player =
        name === 'catch'
          ? catchPlayer
          : name === 'golden'
            ? goldenPlayer
            : name === 'miss'
              ? missPlayer
              : name === 'speedup'
                ? speedupPlayer
                : overPlayer;
      player.seekTo(0);
      player.play();
    },
    [soundOn, catchPlayer, goldenPlayer, missPlayer, speedupPlayer, overPlayer],
  );

  return play;
}
