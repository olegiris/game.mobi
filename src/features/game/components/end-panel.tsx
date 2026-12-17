import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { DIFFICULTIES } from '@/features/game/engine/difficulty';
import type { Difficulty } from '@/features/game/types/game';
import { durations, easings } from '@/lib/motion';

type EndPanelProps = {
  score: number;
  record: boolean;
  best: number;
  /** Longest stretch of eggs caught in a row this run. */
  bestStreak: number;
  /** Coins banked from this run. */
  coins: number;
  difficulty: Difficulty;
  onAgain: () => void;
  onDone: () => void;
};

/**
 * The result card. A new record lands as its own small celebration — the badge drops in
 * after the score settles, so the player reads the number first and then the news.
 */
export function EndPanel({
  score,
  record,
  best,
  bestStreak,
  coins,
  difficulty,
  onAgain,
  onDone,
}: EndPanelProps) {
  const accentForeground = useThemeColor('accent-foreground');
  const muted = useThemeColor('muted');
  const warning = useThemeColor('warning');

  const badge = useSharedValue(0);

  useEffect(() => {
    if (!record) return;
    badge.set(
      withDelay(
        durations.base,
        withTiming(1, { duration: durations.gentle, easing: easings.enter }),
      ),
    );
  }, [record, badge]);

  const badgeStyle = useAnimatedStyle(() => ({
    opacity: badge.get(),
    transform: [{ translateY: (1 - badge.get()) * 8 }, { scale: 0.9 + badge.get() * 0.1 }],
  }));

  return (
    <View className="gap-4 px-5 pb-2">
      <View className="items-center gap-1">
        <Text className="text-sm text-muted">
          {record ? 'A new record' : 'Run over'}
        </Text>
        <Text className="font-rounded text-6xl font-bold text-foreground">{score}</Text>
        <Text className="text-sm text-muted">
          {`${DIFFICULTIES[difficulty].label} · ${score === 1 ? '1 point' : `${score} points`}`}
        </Text>
      </View>

      {record ? (
        <Animated.View className="flex-row items-center justify-center gap-1.5" style={badgeStyle}>
          <Ionicons name="sparkles" size={14} color={accentForeground} />
          <Text className="text-sm font-semibold text-foreground">Your best yet</Text>
        </Animated.View>
      ) : (
        <View className="flex-row items-center justify-center gap-1.5">
          <Ionicons name="trophy-outline" size={14} color={muted} />
          <Text className="text-sm text-muted">{`Best ${best}`}</Text>
        </View>
      )}

      {coins > 0 ? (
        <View className="flex-row items-center justify-center gap-1.5">
          <Ionicons name="ellipse" size={11} color={warning} />
          <Text className="text-sm font-semibold text-foreground">{`+${coins} coins`}</Text>
        </View>
      ) : null}

      {bestStreak >= 3 ? (
        <View className="flex-row items-center justify-center gap-1.5">
          <Ionicons name="flame-outline" size={14} color={muted} />
          <Text className="text-sm text-muted">{`Longest streak ${bestStreak}`}</Text>
        </View>
      ) : null}

      <Pressable
        onPress={onAgain}
        className="min-h-14 flex-row items-center justify-center gap-2 rounded-2xl bg-accent px-5">
        <Ionicons name="refresh" size={18} color={accentForeground} />
        <Text className="text-lg font-semibold text-accent-foreground">Play again</Text>
      </Pressable>

      <Pressable onPress={onDone} className="min-h-11 items-center justify-center">
        <Text className="text-base text-muted">Done</Text>
      </Pressable>
    </View>
  );
}
