import { useEffect } from 'react';
import { View } from 'react-native';
import { useIsFocused } from 'expo-router';

import { Arena } from '@/features/game/components/arena';
import { EndPanel } from '@/features/game/components/end-panel';
import { Hud } from '@/features/game/components/hud';
import { PausePanel } from '@/features/game/components/pause-panel';
import { StartPanel } from '@/features/game/components/start-panel';
import { usePlayScreen } from '@/features/game/hooks/use-play-screen';
import { useGameStore } from '@/features/game/store/game-store';

/**
 * Play — the whole game. The field fills the screen; the only chrome is the HUD over the
 * top and a thin panel at the bottom, which swaps between the start panel, the pause card
 * and the result card. Opening the tab starts nothing: the field sits quiet until the
 * player presses start.
 */
export default function PlayScreen() {
  const game = usePlayScreen();
  const { phase, result, catches, splashes, pause } = game;
  const soundOn = useGameStore((state) => state.sound);
  const setSound = useGameStore((state) => state.setSound);
  const skin = useGameStore((state) => state.skin);
  const eggSkin = useGameStore((state) => state.eggSkin);
  const bankCoins = useGameStore((state) => state.coins);
  const focused = useIsFocused();

  // Leaving the tab mid-run pauses it, so the game never plays behind another screen.
  // Keyed on the focus FLAG, not on a focus effect: a focus effect's cleanup also runs
  // when the screen simply re-renders, which paused the run the moment it started.
  useEffect(() => {
    if (focused) return;
    pause();
  }, [focused, pause]);

  return (
    // The field stops above the floating tab bar: a catch zone hidden behind glass is a
    // missed egg the player could not have reached.
    <View className="flex-1 bg-background pb-safe-offset-22">
      <View
        className="flex-1"
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          game.setArena({ width, height });
        }}>
        {game.arena.width > 0 ? (
          <Arena game={game} catches={catches} splashes={splashes} skin={skin} eggSkin={eggSkin} />
        ) : null}

        {phase === 'playing' || phase === 'paused' ? (
          <Hud
            score={game.score}
            lives={game.lives}
            multiplier={game.multiplier}
            streak={game.streak}
            broken={game.broken}
            frost={game.frost}
            runCoins={game.runCoins}
            best={game.best}
            onPause={pause}
          />
        ) : null}

        {phase === 'paused' ? (
          <PausePanel onResume={game.resume} onQuit={game.endRun} soundOn={soundOn} onSound={setSound} />
        ) : null}
      </View>

      {phase === 'idle' ? (
        <StartPanel
          difficulty={game.difficulty}
          onDifficulty={game.chooseDifficulty}
          best={game.best}
          ghostBeaten={game.ghostBeaten}
          coins={bankCoins}
          onStart={() => game.start()}
        />
      ) : null}

      {phase === 'over' && result ? (
        <EndPanel
          score={result.score}
          record={result.record}
          best={result.best}
          bestStreak={result.bestStreak}
          coins={result.coins}
          difficulty={game.difficulty}
          onAgain={() => game.start()}
          onDone={game.quit}
        />
      ) : null}
    </View>
  );
}
