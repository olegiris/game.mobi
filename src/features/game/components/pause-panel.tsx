import { Ionicons } from '@expo/vector-icons';
import { Switch, useThemeColor } from 'heroui-native';
import { Text, View } from 'react-native';

import { Card } from '@/components/card';
import { ListRow } from '@/components/list-row';
import { Pressable } from '@/components/pressable';
import { useStrings } from '@/features/game/i18n/use-strings';
import { confirmDelete } from '@/lib/confirm';

type PausePanelProps = {
  onResume: () => void;
  onQuit: () => void;
  soundOn: boolean;
  onSound: (on: boolean) => void;
};

/**
 * Pause sits over the frozen field with the run intact underneath. Resume is the one
 * primary action; ending the run is a quiet row behind a confirm, since it throws the
 * score away.
 */
export function PausePanel({ onResume, onQuit, soundOn, onSound }: PausePanelProps) {
  const accentForeground = useThemeColor('accent-foreground');
  const t = useStrings();

  return (
    <View className="absolute inset-0 items-center justify-center bg-background/95 px-6">
      <View className="w-full gap-3">
        <Text className="text-center font-rounded text-3xl font-bold text-foreground">{t.pause.title}</Text>

        <Pressable
          onPress={onResume}
          className="min-h-14 flex-row items-center justify-center gap-2 rounded-2xl bg-accent px-5">
          <Ionicons name="play" size={18} color={accentForeground} />
          <Text className="text-lg font-semibold text-accent-foreground">{t.pause.keepGoing}</Text>
        </Pressable>

        <Card list>
          <ListRow title={t.pause.sound} right={<Switch isSelected={soundOn} onSelectedChange={onSound} />} />
          <ListRow
            title={t.pause.endRun}
            onPress={() =>
              confirmDelete({
                title: t.pause.confirmTitle,
                message: t.pause.confirmMessage,
                confirmLabel: t.pause.confirmLabel,
                cancelLabel: t.common.cancel,
                onConfirm: onQuit,
              })
            }
          />
        </Card>
      </View>
    </View>
  );
}
