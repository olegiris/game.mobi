import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { Segmented } from '@/components/segmented';
import { DIFFICULTIES, DIFFICULTY_ORDER } from '@/features/game/engine/difficulty';
import type { Difficulty } from '@/features/game/types/game';

type StartPanelProps = {
  difficulty: Difficulty;
  onDifficulty: (value: Difficulty) => void;
  best: number;
  ghostBeaten: boolean;
  onStart: () => void;
};

/**
 * The bottom of the Play screen before a run: the difficulty choice, where the thumb
 * already is, and one clear start. It is deliberately a thin strip, not a title card —
 * the field above it is the point.
 */
export function StartPanel({ difficulty, onDifficulty, best, ghostBeaten, onStart }: StartPanelProps) {
  const accentForeground = useThemeColor('accent-foreground');
  const muted = useThemeColor('muted');

  return (
    <View className="gap-4 px-5 pb-safe-offset-22">
      <View className="items-center gap-1">
        <Text className="text-sm text-muted">
          {ghostBeaten ? 'Your record to beat' : "Олег's record to beat"}
        </Text>
        <Text className="font-rounded text-3xl font-bold text-foreground">{best}</Text>
      </View>

      <Segmented
        values={DIFFICULTY_ORDER}
        labels={DIFFICULTY_ORDER.map((value) => DIFFICULTIES[value].label)}
        value={difficulty}
        onChange={onDifficulty}
      />

      <Pressable
        onPress={onStart}
        className="min-h-14 flex-row items-center justify-center gap-2 rounded-2xl bg-accent px-5">
        <Ionicons name="egg-outline" size={20} color={accentForeground} />
        <Text className="text-lg font-semibold text-accent-foreground">Start catching</Text>
      </Pressable>

      <Text className="text-center text-xs text-muted">
        Drag anywhere to move the basket · three eggs, three lives
      </Text>
    </View>
  );
}
