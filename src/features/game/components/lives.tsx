import { View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';

import { durations } from '@/lib/motion';

type LivesProps = {
  lives: number;
  total: number;
};

/**
 * Three egg-shaped pips in the HUD. A lost life's pip empties rather than vanishing, so the
 * count is readable at a glance and the row never shifts.
 */
export function Lives({ lives, total }: LivesProps) {
  return (
    <View className="flex-row items-center gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <Pip key={i} filled={i < lives} />
      ))}
    </View>
  );
}

function Pip({ filled }: { filled: boolean }) {
  const empty = useAnimatedStyle(() => ({
    opacity: withTiming(filled ? 0 : 1, { duration: durations.fast }),
  }));
  return (
    <View className="h-3.5 w-3 items-center justify-center">
      <View className="h-3.5 w-3 rounded-full border border-foreground/70 bg-foreground" />
      <Animated.View className="absolute h-3.5 w-3 rounded-full bg-background" style={empty} />
    </View>
  );
}
