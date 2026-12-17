import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { Text, View } from 'react-native';

import type { Run } from '@/features/game/types/game';
import { useStrings } from '@/features/game/i18n/use-strings';
import { useGameStore } from '@/features/game/store/game-store';

/** "12 Dec · 14:03" — a run's moment in the app's language, short enough for a row. */
function when(endedAt: number, locale: string): string {
  return new Date(endedAt).toLocaleString(locale, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** One run on the board: the score big, then its difficulty and when it happened. */
export function RunRow({ run, rank }: { run: Run; rank: number }) {
  const muted = useThemeColor('muted');
  const accent = useThemeColor('accent');
  const t = useStrings();
  const language = useGameStore((state) => state.language);
  const locale = language === 'ru' ? 'ru-RU' : 'en-GB';

  return (
    <View className="flex-row items-center gap-3 py-3" style={{ minHeight: 44 }}>
      <Text className="w-6 text-right font-rounded text-sm text-muted">{rank}</Text>
      <View className="flex-1 gap-0.5">
        <View className="flex-row items-center gap-1.5">
          <Text className="font-rounded text-lg font-semibold text-foreground">{run.score}</Text>
          {run.wasRecord ? <Ionicons name="sparkles" size={12} color={accent} /> : null}
        </View>
        <Text className="text-sm text-muted">
          {`${t.difficulty[run.difficulty]} · ${when(run.endedAt, locale)}`}
        </Text>
      </View>
      <Ionicons name="egg-outline" size={16} color={muted} />
    </View>
  );
}
