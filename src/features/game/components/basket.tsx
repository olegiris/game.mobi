import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { durations } from '@/lib/motion';

type BasketProps = {
  /** Basket centre in px, already eased by the game. */
  x: SharedValue<number>;
  /** Full basket width in px. */
  width: SharedValue<number>;
  /** Top edge of the rim, in px from the top of the arena. */
  top: number;
  /** Bumped on every catch — triggers the squash. */
  squashKey: number;
};

const SLATS = 7;

/**
 * The basket, drawn rather than shipped as a bitmap: a woven bowl of alternating light and
 * dark wicker slats with a gold rim — the crisp native version of the original's low-res
 * checkered PNG, and the pattern the egg sprite echoes. It squashes and settles on a catch.
 */
export function Basket({ x, width, top, squashKey }: BasketProps) {
  const squash = useSharedValue(1);

  useEffect(() => {
    if (squashKey === 0) return;
    squash.set(
      withSequence(
        withTiming(0.88, { duration: durations.fast, easing: Easing.out(Easing.cubic) }),
        withTiming(1, { duration: durations.base, easing: Easing.out(Easing.cubic) }),
      ),
    );
  }, [squashKey, squash]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() - width.get() / 2 }, { scaleY: squash.get() }],
  }));

  const sizeStyle = useAnimatedStyle(() => ({ width: width.get() }));

  return (
    <Animated.View className="absolute left-0" style={[{ top }, containerStyle]} pointerEvents="none">
      <Animated.View style={sizeStyle} className="items-center">
        <View className="h-2 w-full rounded-full bg-accent" />
        <View className="w-full flex-row overflow-hidden rounded-b-3xl">
          {Array.from({ length: SLATS }).map((_, i) => (
            <View
              key={i}
              className={i % 2 === 0 ? 'h-14 flex-1 bg-warning' : 'h-14 flex-1 bg-warning/60'}
            />
          ))}
        </View>
        <View className="h-1.5 w-[92%] rounded-full bg-accent/70" />
      </Animated.View>
    </Animated.View>
  );
}
