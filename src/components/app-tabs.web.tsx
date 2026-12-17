import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import type { Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { useStrings } from '@/features/game/i18n/use-strings';

// The typed-route union is generated when the app next boots; the casts keep this file
// type-checking against a stale .expo/types/router.d.ts between route changes.
const SCORES: Href = '/scores' as Href;
const SHOP: Href = '/shop' as Href;
const RULES: Href = '/rules' as Href;

export default function AppTabs() {
  const t = useStrings();
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="play" href="/" asChild>
            <TabButton>{t.tabs.play}</TabButton>
          </TabTrigger>
          <TabTrigger name="scores" href={SCORES} asChild>
            <TabButton>{t.tabs.scores}</TabButton>
          </TabTrigger>
          <TabTrigger name="shop" href={SHOP} asChild>
            <TabButton>{t.tabs.shop}</TabButton>
          </TabTrigger>
          <TabTrigger name="rules" href={RULES} asChild>
            <TabButton>{t.tabs.rules}</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps) {
  return (
    <Pressable {...props} className="rounded-xl px-4 py-2 active:opacity-70">
      <Text
        className={
          isFocused ? 'text-sm font-medium text-foreground' : 'text-sm font-medium text-muted'
        }>
        {children}
      </Text>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  return (
    <View {...props} className="absolute w-full flex-row items-center justify-center p-4">
      <View className="w-full max-w-3xl flex-row items-center gap-2 rounded-2xl bg-surface px-5 py-2">
        {props.children}
      </View>
    </View>
  );
}
