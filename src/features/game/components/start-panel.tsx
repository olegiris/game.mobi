import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { Segmented } from '@/components/segmented';
import { DIFFICULTY_ORDER } from '@/features/game/engine/difficulty';
import { useStrings } from '@/features/game/i18n/use-strings';
import type { Difficulty } from '@/features/game/types/game';

type StartPanelProps = {
  difficulty: Difficulty;
  onDifficulty: (value: Difficulty) => void;
  best: number;
  ghostBeaten: boolean;
  /** Coins in the bank, shown so the shop's money is visible before a run. */
  coins: number;
  onStart: () => void;
};

/**
 * The bottom of the Play screen before a run: the difficulty choice, where the thumb
 * already is, and one clear start. It is deliberately a thin strip, not a title card —
 * the field above it is the point.
 */
export function StartPanel({
  difficulty,
  onDifficulty,
  best,
  ghostBeaten,
  coins,
  onStart,
}: StartPanelProps) {
  const accentForeground = useThemeColor('accent-foreground');
  const muted = useThemeColor('muted');
  const warning = useThemeColor('warning');
  const t = useStrings();

  return (
    <View className="gap-4 px-5 pb-2">
      <View className="flex-row items-center justify-center gap-6">
        <View className="items-center gap-0.5">
          <Text className="text-xs uppercase tracking-wide text-muted">
            {ghostBeaten ? t.play.yourRecord : t.play.authorRecord}
          </Text>
          <Text className="font-rounded text-3xl font-bold text-foreground">{best}</Text>
        </View>
        <View className="h-8 w-px bg-border" />
        <View className="items-center gap-0.5">
          <Text className="text-xs uppercase tracking-wide text-muted">{t.play.coins}</Text>
          <View className="flex-row items-center gap-1.5">
            <Ionicons name="ellipse" size={14} color={warning} />
            <Text className="font-rounded text-3xl font-bold text-foreground">{coins}</Text>
          </View>
        </View>
      </View>

      <Segmented
        values={DIFFICULTY_ORDER}
        labels={DIFFICULTY_ORDER.map((value) => t.difficulty[value])}
        value={difficulty}
        onChange={onDifficulty}
      />

      <Pressable
        onPress={onStart}
        className="min-h-14 flex-row items-center justify-center gap-2 rounded-2xl bg-accent px-5">
        <Ionicons name="egg-outline" size={20} color={accentForeground} />
        <Text className="text-lg font-semibold text-accent-foreground">{t.play.start}</Text>
      </Pressable>

      <Text className="text-center text-xs text-muted">
        {t.play.hint}
      </Text>
    </View>
  );
}
