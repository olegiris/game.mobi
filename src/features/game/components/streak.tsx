import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { STREAK_VISIBLE, streakMultiplierFor } from '@/features/game/engine/difficulty';
import { useStrings } from '@/features/game/i18n/use-strings';
import { durations, easings } from '@/lib/motion';

type StreakProps = {
  streak: number;
  /** The streak a miss just wiped out, shown for a moment in its place. */
  broken: { streak: number; key: number } | null;
};

/**
 * The catch streak, under the score: a yolk pill that says how many eggs in a row and
 * what they are worth. It pops on every catch and pops harder when the run reaches a new
 * multiplier; a dropped egg flips it to a quiet "streak lost" for a beat, then it hides.
 */
export function Streak({ streak, broken }: StreakProps) {
  const accentForeground = useThemeColor('accent-foreground');
  const danger = useThemeColor('danger');
  const t = useStrings();

  const pop = useSharedValue(1);
  const multiplier = streakMultiplierFor(streak);
  const breaking = broken !== null && streak < STREAK_VISIBLE;

  useEffect(() => {
    if (streak < STREAK_VISIBLE) return;
    // A new multiplier is the moment worth selling: a bigger stamp than a plain catch.
    const peak = multiplier > streakMultiplierFor(streak - 1) ? 1.22 : 1.1;
    pop.set(
      withSequence(
        withTiming(peak, { duration: durations.fast, easing: easings.enter }),
        withTiming(1, { duration: durations.base, easing: easings.enter }),
      ),
    );
  }, [streak, multiplier, pop]);

  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.get() }] }));

  const shown = breaking ? broken.streak : streak;
  if (shown < STREAK_VISIBLE) return null;

  if (breaking) {
    return (
      <View className="flex-row items-center gap-1">
        <Ionicons name="close-circle" size={12} color={danger} />
        <Text className="text-xs font-semibold text-muted">{t.play.streakLost(shown)}</Text>
      </View>
    );
  }

  return (
    <Animated.View style={popStyle}>
      <View className="flex-row items-center gap-1.5 self-start rounded-full bg-accent px-2.5 py-1">
        <Ionicons name="flame" size={12} color={accentForeground} />
        <Text className="text-xs font-bold text-accent-foreground">{`×${multiplier}`}</Text>
        <Text className="text-xs font-semibold text-accent-foreground">{t.play.streakCount(streak)}</Text>
      </View>
    </Animated.View>
  );
}
