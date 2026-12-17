import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { ScrollView, Text, View } from 'react-native';

import { Card } from '@/components/card';
import { Pressable } from '@/components/pressable';
import { Section } from '@/components/section';
import { RunRow } from '@/features/game/components/run-row';
import { useGameStore } from '@/features/game/store/game-store';
import { confirmDelete } from '@/lib/confirm';

/**
 * Scores — the board. One big record card at the top (the number the player is chasing),
 * then the runs that got there, newest first. Clearing is behind a confirm, and keeps the
 * record, because a record you can delete by accident is not a record.
 */
export default function ScoresScreen() {
  const best = useGameStore((state) => state.best);
  const runs = useGameStore((state) => state.runs);
  const clearRuns = useGameStore((state) => state.clearRuns);
  const coins = useGameStore((state) => state.coins);
  const coinsEarned = useGameStore((state) => state.coinsEarned);
  const muted = useThemeColor('muted');
  const accent = useThemeColor('accent');
  const warning = useThemeColor('warning');

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-5 pt-safe-offset-2 pb-safe-offset-22 gap-6">
      <Text className="text-3xl font-bold text-foreground">Scores</Text>

      <Card>
        <View className="items-center gap-1">
          <Text className="text-xs uppercase tracking-wide text-muted">Record to beat</Text>
          <Text className="font-rounded text-7xl font-bold text-foreground">{best}</Text>
          <Text className="text-sm text-muted">
            {runs.length === 0 ? 'No runs yet — the field is waiting' : `${runs.length} runs kept`}
          </Text>
        </View>
        <View className="h-px bg-border" />
        <View className="flex-row items-center justify-center gap-1.5">
          <Ionicons name="egg-outline" size={14} color={accent} />
          <Text className="text-xs text-muted">Golden eggs count three</Text>
        </View>
      </Card>

      <Section title="Coins">
        <Card list>
          <View className="flex-row items-center justify-between gap-3 py-3" style={{ minHeight: 44 }}>
            <View className="flex-row items-center gap-3">
              <Ionicons name="ellipse" size={16} color={warning} />
              <Text className="text-base text-foreground">In the bank</Text>
            </View>
            <Text className="font-rounded text-lg font-semibold text-foreground">{coins}</Text>
          </View>
          <View className="flex-row items-center justify-between gap-3 py-3" style={{ minHeight: 44 }}>
            <View className="flex-row items-center gap-3">
              <Ionicons name="trending-up-outline" size={16} color={muted} />
              <Text className="text-base text-foreground">Earned all time</Text>
            </View>
            <Text className="font-rounded text-lg font-semibold text-foreground">{coinsEarned}</Text>
          </View>
        </Card>
      </Section>

      <Section title="Recent runs">
        {runs.length === 0 ? (
          <Card>
            <Text className="text-center text-base text-muted">
              Play a run and it lands here.
            </Text>
          </Card>
        ) : (
          <Card list>
            {runs.map((run, index) => (
              <RunRow key={run.id} run={run} rank={index + 1} />
            ))}
          </Card>
        )}
      </Section>

      {runs.length > 0 ? (
        <Pressable
          onPress={() =>
            confirmDelete({
              title: 'Clear the scoreboard?',
              message: 'Every run goes; the record stays.',
              confirmLabel: 'Clear',
              onConfirm: clearRuns,
            })
          }
          className="flex-row items-center justify-center gap-1.5 py-2">
          <Ionicons name="trash-outline" size={14} color={muted} />
          <Text className="text-sm text-muted">Clear scoreboard</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}
