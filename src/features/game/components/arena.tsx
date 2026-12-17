import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useThemeColor } from 'heroui-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { Basket } from '@/features/game/components/basket';
import { CatchBurst } from '@/features/game/components/catch-burst';
import { Egg } from '@/features/game/components/egg';
import { Shelf } from '@/features/game/components/shelf';
import type { usePlayScreen } from '@/features/game/hooks/use-play-screen';
import { paletteFor } from '@/features/game/engine/skins';
import type { EggSkinID, SkinID } from '@/features/game/types/game';
import { durations } from '@/lib/motion';
import { FLOOR_Y } from '@/features/game/engine/world';
import type { Catch, Splash } from '@/features/game/types/game';

type ArenaProps = {
  game: ReturnType<typeof usePlayScreen>;
  catches: Catch[];
  splashes: Splash[];
  /** The basket the player has on. */
  skin: SkinID;
  /** The shell the plain eggs wear. */
  eggSkin: EggSkinID;
};

const EGG_SIZE_RATIO = 0.072;

/**
 * The playing field: everything that moves during a run, plus the drag surface. It fills
 * the screen edge to edge — the game is the screen, not a card on it.
 */
export function Arena({ game, catches, splashes, skin, eggSkin }: ArenaProps) {
  const { arena, eggSlots, shelfSlots, basketX, basketWidth, basketTop, pointerX, frost } = game;
  const look = paletteFor(skin);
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
      <BasketGlow x={basketX} top={basketTop} color={look.glow} />
      <Frost frost={frost} />

      {shelfSlots.map((slot, i) => (
        <Shelf key={`shelf-${i}`} slot={slot} />
      ))}

      {eggSlots.map((slot, i) => (
        <Egg key={`egg-${i}`} slot={slot} size={eggSize} arenaWidth={arena.width} skin={eggSkin} />
      ))}

      <Basket
        x={basketX}
        width={basketWidth}
        top={basketTop - 10}
        squashKey={catches.length > 0 ? catches[catches.length - 1].id : 0}
        skin={skin}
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

/** A soft coloured pool under the basket, riding with it so the skin reads before an egg falls. */
function BasketGlow({
  x,
  top,
  color,
}: {
  x: SharedValue<number>;
  top: number;
  color: string;
}) {
  const WIDTH = 230;
  const HEIGHT = 150;
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() - WIDTH / 2 }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      className="absolute left-0"
      style={[{ top: top - 52, width: WIDTH, height: HEIGHT }, style]}>
      <Svg width={WIDTH} height={HEIGHT}>
        <Defs>
          <RadialGradient id="basketGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={color} stopOpacity={0.34} />
            <Stop offset="45%" stopColor={color} stopOpacity={0.16} />
            <Stop offset="100%" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={WIDTH / 2} cy={HEIGHT / 2} rx={WIDTH / 2} ry={HEIGHT / 2} fill="url(#basketGlow)" />
      </Svg>
    </Animated.View>
  );
}

/** A pale blue veil that fades in while a frost egg is holding the field. */
function Frost({ frost }: { frost: number }) {
  const success = useThemeColor('success');
  const veil = useSharedValue(frost > 0 ? 1 : 0);

  useEffect(() => {
    veil.set(withTiming(frost > 0 ? 1 : 0, { duration: durations.gentle }));
  }, [frost, veil]);

  const style = useAnimatedStyle(() => ({ opacity: veil.get() * 0.1 }));

  return (
    <Animated.View
      pointerEvents="none"
      className="absolute inset-0"
      style={[{ backgroundColor: success }, style]}
    />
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
  // A splash on the floor is a dropped egg; one mid-field is a rotten egg caught.
  const top = (splash.y ?? floor) - 26;
  return (
    <View pointerEvents="none" className="absolute items-center" style={{ left: splash.x - 12, top }}>
      <Ionicons name="close" size={24} color={color} />
    </View>
  );
}
