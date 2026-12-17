import { Image } from 'expo-image';
import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import type { EggSlot } from '@/features/game/hooks/use-play-screen';

const CREAM = require('@/assets/images/egg/whole.png');
const GOLDEN = require('@/assets/images/egg/golden.png');

const ASPECT = 549 / 512;

type EggProps = {
  slot: EggSlot;
  /** Rendered egg height in px. */
  size: number;
  arenaWidth: number;
};

/**
 * One falling egg, driven entirely by shared values so it moves on the UI thread. The
 * sprite is the repository's own hand-drawn zigzag egg; the golden variant is a second
 * layer whose opacity follows the slot's `gold` value, so a single sprite component
 * covers both without a React re-render mid-fall.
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

  const goldStyle = useAnimatedStyle(() => ({ opacity: slot.gold.get() }));

  return (
    <Animated.View
      pointerEvents="none"
      className="absolute left-0 top-0"
      style={[{ width, height: size }, style]}>
      <View className="absolute inset-0">
        <Image source={CREAM} style={{ width, height: size }} contentFit="contain" />
      </View>
      <Animated.View className="absolute inset-0" style={goldStyle}>
        <Image source={GOLDEN} style={{ width, height: size }} contentFit="contain" />
      </Animated.View>
    </Animated.View>
  );
}
