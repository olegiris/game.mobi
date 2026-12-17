import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { useThemeColor } from 'heroui-native';

import { useStrings } from '@/features/game/i18n/use-strings';

export default function AppTabs() {
  // The tab bar reads the SAME tokens as every screen, so it can never drift to the
  // scaffold's neutral palette.
  const background = useThemeColor('background');
  // The selected tab tint tracks the brand ACCENT token (icon + label) — never the iOS
  // default blue, so the native tab bar matches the app's design tokens.
  const accent = useThemeColor('accent');
  const t = useStrings();

  // ICON API — EXACT: the Icon takes the `sf` PROP (SF Symbol, iOS) + the `md` PROP
  // (Material Symbol, Android). There is NO `sf:` URI protocol — a string in `src` is
  // an invalid image source and renders a BLANK icon. `src={require(...png)}` is only
  // for custom image assets (see src/assets/images/tabIcons/ if you need one).
  // `disableAutomaticContentInsets` on EVERY Trigger. Do not remove it. Without it
  // expo-router turns on a SECOND inset mechanism behind the screens' backs, and it
  // stacks on top of the safe-area utility classes every screen already carries:
  //   iOS: react-native-screens flips the screen's first descendant ScrollView to
  //        contentInsetAdjustmentBehavior = Automatic, which insets top AND bottom.
  //   Android: the screen gets wrapped in <SafeAreaView edges={{ bottom: true }}>.
  // A screen root with `pt-safe-offset-2 pb-safe-offset-22` is then padded TWICE: the
  // status bar counted twice on iOS (the giant band above the large title), the home
  // indicator twice on both platforms. Switching it off here restores the invariant the
  // whole design system rests on: the utility classes are the ONE inset mechanism, and a
  // screen lays out the same on iOS and Android.
  return (
    <NativeTabs backgroundColor={background} tintColor={accent}>
      <NativeTabs.Trigger name="index" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label>{t.tabs.play}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="gamecontroller.fill" md="sports_esports" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="scores" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label>{t.tabs.scores}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="trophy.fill" md="emoji_events" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="shop" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label>{t.tabs.shop}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="bag.fill" md="shopping_bag" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="rules" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label>{t.tabs.rules}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="questionmark.circle.fill" md="help" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
