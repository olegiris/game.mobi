import { Ionicons } from '@expo/vector-icons';
import { Switch, useThemeColor } from 'heroui-native';
import { ScrollView, Text, View } from 'react-native';

import { Card } from '@/components/card';
import { ListRow } from '@/components/list-row';
import { Section } from '@/components/section';
import { Segmented } from '@/components/segmented';
import { useStrings } from '@/features/game/i18n/use-strings';
import { useGameStore } from '@/features/game/store/game-store';
import type { Language } from '@/features/game/types/game';
import { confirmDelete } from '@/lib/confirm';

const RULE_ICONS: { key: keyof ReturnType<typeof useStrings>['rules']['entries']; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'drag', icon: 'hand-left-outline' },
  { key: 'lives', icon: 'egg-outline' },
  { key: 'speed', icon: 'trending-up-outline' },
  { key: 'shelves', icon: 'remove-outline' },
  { key: 'golden', icon: 'sparkles-outline' },
  { key: 'coins', icon: 'ellipse-outline' },
  { key: 'frost', icon: 'snow-outline' },
  { key: 'heart', icon: 'heart-outline' },
  { key: 'rotten', icon: 'skull-outline' },
  { key: 'streak', icon: 'flame-outline' },
];

const LANGUAGES: readonly Language[] = ['en', 'ru'];

/**
 * Rules — how the game works, the two switches (sound, haptics), the language, and the one
 * destructive action (clearing the board), which stays behind a confirm.
 */
export default function RulesScreen() {
  const sound = useGameStore((state) => state.sound);
  const setSound = useGameStore((state) => state.setSound);
  const haptics = useGameStore((state) => state.haptics);
  const setHaptics = useGameStore((state) => state.setHaptics);
  const runs = useGameStore((state) => state.runs);
  const clearRuns = useGameStore((state) => state.clearRuns);
  const language = useGameStore((state) => state.language);
  const setLanguage = useGameStore((state) => state.setLanguage);
  const muted = useThemeColor('muted');
  const t = useStrings();

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-5 pt-safe-offset-2 pb-safe-offset-22 gap-6">
      <Text className="text-3xl font-bold text-foreground">{t.rules.title}</Text>

      <Card list>
        {RULE_ICONS.map(({ key, icon }) => (
          <View key={key} className="flex-row items-start gap-3 py-3" style={{ minHeight: 44 }}>
            <View className="pt-0.5">
              <Ionicons name={icon} size={18} color={muted} />
            </View>
            <View className="flex-1 gap-0.5">
              <Text className="text-base font-semibold text-foreground">
                {t.rules.entries[key].title}
              </Text>
              <Text className="text-sm text-muted">{t.rules.entries[key].body}</Text>
            </View>
          </View>
        ))}
      </Card>

      <Section title={t.rules.feel}>
        <Card list>
          <ListRow
            title={t.rules.sound}
            subtitle={t.rules.soundNote}
            right={<Switch isSelected={sound} onSelectedChange={setSound} />}
          />
          <ListRow
            title={t.rules.haptics}
            subtitle={t.rules.hapticsNote}
            right={<Switch isSelected={haptics} onSelectedChange={setHaptics} />}
          />
        </Card>
      </Section>

      <Section title={t.rules.language}>
        <Card>
          <View className="gap-3">
            <Text className="text-sm text-muted">{t.rules.languageNote}</Text>
            <Segmented
              values={LANGUAGES}
              labels={LANGUAGES.map((value) =>
                value === 'en' ? t.language.english : t.language.russian,
              )}
              value={language}
              onChange={setLanguage}
            />
          </View>
        </Card>
      </Section>

      <Section title={t.rules.scoreboard}>
        <Card list>
          <ListRow
            title={t.rules.clearScoreboard}
            subtitle={
              runs.length === 0 ? t.rules.nothingToClear : t.rules.runsKept(runs.length)
            }
            onPress={() =>
              confirmDelete({
                title: t.rules.clearTitle,
                message: t.rules.clearMessage,
                confirmLabel: t.rules.clearLabel,
                cancelLabel: t.common.cancel,
                onConfirm: clearRuns,
              })
            }
          />
        </Card>
      </Section>

      <Text className="px-1 text-xs leading-5 text-muted">{t.rules.footer}</Text>
    </ScrollView>
  );
}
