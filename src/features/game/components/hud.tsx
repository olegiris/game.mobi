import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';
import { Pressable } from '@/components/pressable';

import { Lives } from '@/features/game/components/lives';
import { Streak } from '@/features/game/components/streak';
import { useStrings } from '@/features/game/i18n/use-strings';
import { durations, easings } from '@/lib/motion';

type HudProps = {
  score: number;
  lives: number;
  /** Fall-speed multiplier — the eggs getting faster, not the streak's points bonus. */
  multiplier: number;
  streak: number;
  broken: { streak: number; key: number } | null;
  /** Seconds of frost left on the field — 0 when it is thawing. */
  frost: number;
  /** Coins caught this run. */
  runCoins: number;
  best: number;
  onPause: () => void;
};

/**
 * The run's heads-up display, floating on the field: lives and score at the left (score in
 * fat rounded numerals — the game's voice), the record and a pause button at the right.
 * The score stamps down whenever it changes.
 */
export function Hud({
  score,
  lives,
  multiplier,
  streak,
  broken,
  frost,
  runCoins,
  best,
  onPause,
}: HudProps) {
  const stamp = useSharedValue(1);
  const foreground = useThemeColor('foreground');
  const muted = useThemeColor('muted');
  const success = useThemeColor('success');
  const warning = useThemeColor('warning');
  const t = useStrings();

  useEffect(() => {
    if (score === 0) return;
    stamp.set(
      withSequence(
        withTiming(1.16, { duration: durations.fast, easing: easings.enter }),
        withTiming(1, { duration: durations.base, easing: easings.enter }),
      ),
    );
  }, [score, stamp]);

  const scoreStyle = useAnimatedStyle(() => ({ transform: [{ scale: stamp.get() }] }));

  return (
    <View className="absolute inset-x-0 top-0 flex-row items-start justify-between px-5 pt-safe-offset-2">
      <View className="gap-2">
        <Lives lives={lives} total={3} />
        <Animated.Text
          className="font-rounded text-5xl font-bold text-foreground"
          style={scoreStyle}>
          {score}
        </Animated.Text>
        <Streak streak={streak} broken={broken} />
        {frost > 0 ? (
          <View className="flex-row items-center gap-1">
            <Ionicons name="snow" size={12} color={success} />
            <Text className="text-xs font-semibold text-success">{t.play.frozen(frost)}</Text>
          </View>
        ) : null}
        {multiplier > 1 ? (
          <View className="flex-row items-center gap-1">
            <Ionicons name="flash" size={11} color={muted} />
            <Text className="text-xs font-semibold text-muted">{t.play.speed(multiplier.toFixed(1))}</Text>
          </View>
        ) : null}
      </View>

      <View className="flex-row items-center gap-3">
        <View className="items-end gap-0.5">
          <View className="flex-row items-center gap-1">
            <Ionicons name="ellipse" size={9} color={warning} />
            <Text className="font-rounded text-lg font-semibold text-foreground">{runCoins}</Text>
          </View>
          <Text className="text-xs uppercase tracking-wide text-muted">{t.play.best}</Text>
          <Text className="font-rounded text-lg font-semibold text-foreground">{best}</Text>
        </View>
        <Pressable
          onPress={onPause}
          accessibilityLabel={t.play.pause}
          className="h-11 w-11 items-center justify-center rounded-full bg-surface">
          <Ionicons name="pause" size={18} color={foreground} />
        </Pressable>
      </View>
    </View>
  );
}
