import { Ionicons } from '@expo/vector-icons';
import { Switch, useThemeColor } from 'heroui-native';
import { ScrollView, Text, View } from 'react-native';

import { Card } from '@/components/card';
import { ListRow } from '@/components/list-row';
import { Section } from '@/components/section';
import { useGameStore } from '@/features/game/store/game-store';
import { confirmDelete } from '@/lib/confirm';

const RULES: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string }[] = [
  {
    icon: 'hand-left-outline',
    title: 'Drag anywhere',
    body: 'The basket follows your finger across the field. You never have to land on it.',
  },
  {
    icon: 'egg-outline',
    title: 'Three eggs, three lives',
    body: 'Every egg that hits the ground costs one. The third is the last.',
  },
  {
    icon: 'trending-up-outline',
    title: 'It gets faster',
    body: 'Every ten points speeds the eggs up, a step at a time, until the cap.',
  },
  {
    icon: 'remove-outline',
    title: 'Shelves are a gift',
    body: 'Eggs bounce off the planks — plenty of time to slide under and catch.',
  },
  {
    icon: 'sparkles-outline',
    title: 'Golden eggs count three',
    body: 'Gold is worth three points and five coins, and its catch blooms amber. Worth the reach.',
  },
  {
    icon: 'ellipse-outline',
    title: 'Every egg pays coins',
    body: 'Coins go into the bank when the run ends, and the shop spends them on baskets. Your streak multiplies the coins as well as the points.',
  },
  {
    icon: 'snow-outline',
    title: 'Frost slows everything',
    body: 'The pale blue egg freezes every egg on the field for five seconds. The HUD counts it down.',
  },
  {
    icon: 'heart-outline',
    title: 'Hearts give a life back',
    body: 'The coral egg with the white heart restores one of your three lives. It cannot go above three.',
  },
  {
    icon: 'skull-outline',
    title: 'Never catch a rotten egg',
    body: 'The olive egg with the rot blotches costs you a life AND your streak. Let it fall — a rotten egg on the floor costs nothing.',
  },
  {
    icon: 'flame-outline',
    title: 'Streaks pay more',
    body: 'Catch eggs in a row without dropping one and the multiplier climbs — ×2 at three, up to ×5 at twelve. A single miss takes it all back to the start.',
  },
];

/**
 * Rules — how the game works, then the two switches (sound, haptics) and the one
 * destructive action (clearing the board), which stays behind a confirm.
 */
export default function RulesScreen() {
  const sound = useGameStore((state) => state.sound);
  const setSound = useGameStore((state) => state.setSound);
  const haptics = useGameStore((state) => state.haptics);
  const setHaptics = useGameStore((state) => state.setHaptics);
  const runs = useGameStore((state) => state.runs);
  const clearRuns = useGameStore((state) => state.clearRuns);
  const muted = useThemeColor('muted');

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-5 pt-safe-offset-2 pb-safe-offset-22 gap-6">
      <Text className="text-3xl font-bold text-foreground">How to play</Text>

      <Card list>
        {RULES.map((rule) => (
          <View key={rule.title} className="flex-row items-start gap-3 py-3" style={{ minHeight: 44 }}>
            <View className="pt-0.5">
              <Ionicons name={rule.icon} size={18} color={muted} />
            </View>
            <View className="flex-1 gap-0.5">
              <Text className="text-base font-semibold text-foreground">{rule.title}</Text>
              <Text className="text-sm text-muted">{rule.body}</Text>
            </View>
          </View>
        ))}
      </Card>

      <Section title="Feel">
        <Card list>
          <ListRow
            title="Sound"
            subtitle="Catch, miss and the final shell"
            right={
              <Switch isSelected={sound} onSelectedChange={setSound} />
            }
          />
          <ListRow
            title="Haptics"
            subtitle="A tap on every catch"
            right={
              <Switch isSelected={haptics} onSelectedChange={setHaptics} />
            }
          />
        </Card>
      </Section>

      <Section title="Scoreboard">
        <Card list>
          <ListRow
            title="Clear scoreboard"
            subtitle={runs.length === 0 ? 'Nothing to clear yet' : `${runs.length} runs kept`}
            onPress={() =>
              confirmDelete({
                title: 'Clear the scoreboard?',
                message: 'Every run goes; the record stays.',
                confirmLabel: 'Clear',
                onConfirm: clearRuns,
              })
            }
          />
        </Card>
      </Section>

      <Text className="px-1 text-xs leading-5 text-muted">
        A port of Catch the Egg, the little pygame game in this repository — same rules, same
        record to beat (174, set by its author), now on the phone.
      </Text>
    </ScrollView>
  );
}
