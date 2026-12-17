import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useThemeColor } from 'heroui-native';

import { Basket } from '@/features/game/components/basket';
import { CatchBurst } from '@/features/game/components/catch-burst';
import { Egg } from '@/features/game/components/egg';
import { Shelf } from '@/features/game/components/shelf';
import type { usePlayScreen } from '@/features/game/hooks/use-play-screen';
import { FLOOR_Y } from '@/features/game/engine/world';
import type { Catch, Splash } from '@/features/game/types/game';

type ArenaProps = {
  game: ReturnType<typeof usePlayScreen>;
  catches: Catch[];
  splashes: Splash[];
};

const EGG_SIZE_RATIO = 0.072;

/**
 * The playing field: everything that moves during a run, plus the drag surface. It fills
 * the screen edge to edge — the game is the screen, not a card on it.
 */
export function Arena({ game, catches, splashes }: ArenaProps) {
  const { arena, eggSlots, shelfSlots, basketX, basketWidth, basketTop, pointerX } = game;
  const eggSize = arena.height * EGG_SIZE_RATIO;
  const danger = useThemeColor('danger');

  const drag = Gesture.Pan()
    .minDistance(0)
    .onBegin((event) => {
      'worklet';
      pointerX.set(event.x);
    })
    .onUpdate((event) => {
      'worklet';
      pointerX.set(event.x);
    });

  return (
    <View className="flex-1 overflow-hidden">
      <Dust />

      {shelfSlots.map((slot, i) => (
        <Shelf key={`shelf-${i}`} slot={slot} />
      ))}

      {eggSlots.map((slot, i) => (
        <Egg key={`egg-${i}`} slot={slot} size={eggSize} arenaWidth={arena.width} />
      ))}

      <Basket
        x={basketX}
        width={basketWidth}
        top={basketTop - 10}
        squashKey={catches.length > 0 ? catches[catches.length - 1].id : 0}
      />

      {catches.map((hit) => (
        <CatchBurst key={hit.id} catch={hit} y={hit.y} />
      ))}

      {splashes.map((splash) => (
        <Splash key={splash.id} splash={splash} floor={FLOOR_Y * arena.height} color={danger} />
      ))}

      <GestureDetector gesture={drag}>
        <View className="absolute inset-0" />
      </GestureDetector>
    </View>
  );
}

/** The field's faint static: a scatter of dim squares, as in the original's background. */
function Dust() {
  const dots = Array.from({ length: 26 }).map((_, i) => ({
    id: i,
    top: (i * 37) % 100,
    left: (i * 61) % 100,
    size: i % 3 === 0 ? 6 : 3,
  }));
  return (
    <View pointerEvents="none" className="absolute inset-0">
      {dots.map((dot) => (
        <View
          key={dot.id}
          className="absolute rounded-sm bg-foreground/5"
          style={{ top: `${dot.top}%`, left: `${dot.left}%`, width: dot.size, height: dot.size }}
        />
      ))}
    </View>
  );
}

/** Where an egg was missed: a small cross on the floor, in the danger colour. */
function Splash({ splash, floor, color }: { splash: Splash; floor: number; color: string }) {
  return (
    <View pointerEvents="none" className="absolute items-center" style={{ left: splash.x - 12, top: floor - 26 }}>
      <Ionicons name="close" size={24} color={color} />
    </View>
  );
}
