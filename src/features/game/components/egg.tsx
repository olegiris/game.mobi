import { Image } from 'expo-image';
import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { KIND_ORDER } from '@/features/game/engine/eggs';
import type { EggSlot } from '@/features/game/hooks/use-play-screen';

/** One sprite per egg kind, in KIND_ORDER's order — the slot's `kind` picks the layer. */
const ART = {
  plain: require('@/assets/images/egg/whole.png'),
  golden: require('@/assets/images/egg/golden.png'),
  frost: require('@/assets/images/egg/frost.png'),
  heart: require('@/assets/images/egg/heart.png'),
  rotten: require('@/assets/images/egg/rotten.png'),
};

const ASPECT = 549 / 512;

type EggProps = {
  slot: EggSlot;
  /** Rendered egg height in px. */
  size: number;
  arenaWidth: number;
};

/**
 * One falling egg, driven entirely by shared values so it moves on the UI thread. All
 * five kinds are the same hand-drawn zigzag egg with their own colours and glyph; they
 * are stacked here and switched by the slot's `kind` value, so a change of egg never
 * causes a React render mid-fall.
 */
export function Egg({ slot, size, arenaWidth }: EggProps) {
  const width = Math.min(size * ASPECT, arenaWidth);

  const style = useAnimatedStyle(() => ({
    opacity: slot.opacity.get(),
    transform: [
      { translateX: slot.x.get() - width / 2 },
      { translateY: slot.y.get() - (size * slot.scale.get()) / 2 },
      { scale: slot.scale.get() },
      { rotate: `${slot.tilt.get()}deg` },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      className="absolute left-0 top-0"
      style={[{ width, height: size }, style]}>
      {KIND_ORDER.map((kind, index) => (
        <KindLayer key={kind} kind={kind} index={index} slot={slot} width={width} size={size} />
      ))}
    </Animated.View>
  );
}

type KindLayerProps = {
  kind: keyof typeof ART;
  index: number;
  slot: EggSlot;
  width: number;
  size: number;
};

/** One kind's art, visible only while the slot says it is that kind. */
function KindLayer({ kind, index, slot, width, size }: KindLayerProps) {
  const style = useAnimatedStyle(() => ({ opacity: slot.kind.get() === index ? 1 : 0 }));
  return (
    <Animated.View className="absolute inset-0" style={style}>
      <View className="absolute inset-0">
        <Image source={ART[kind]} style={{ width, height: size }} contentFit="contain" />
      </View>
    </Animated.View>
  );
}
