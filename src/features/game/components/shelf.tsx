import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import type { ShelfSlot } from '@/features/game/hooks/use-play-screen';

/** A plank an egg can bounce off — the original's "доска", dark wood on the night field. */
export function Shelf({ slot }: { slot: ShelfSlot }) {
  const style = useAnimatedStyle(() => ({
    opacity: slot.opacity.get(),
    transform: [{ translateX: slot.x.get() }, { translateY: slot.y.get() }],
  }));
  const sizeStyle = useAnimatedStyle(() => ({ width: slot.width.get() }));

  return (
    <Animated.View className="absolute left-0 top-0" style={style} pointerEvents="none">
      <Animated.View style={sizeStyle}>
        <View className="h-2 w-full rounded-full bg-surface-secondary" />
        <View className="h-1 w-full" />
        <View className="h-px w-full bg-border" />
      </Animated.View>
    </Animated.View>
  );
}
