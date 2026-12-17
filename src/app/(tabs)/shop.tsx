import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { ScrollView, Text, View } from 'react-native';
import { Presets } from 'react-native-pulsar';

import { Card } from '@/components/card';
import { Pressable } from '@/components/pressable';
import { Section } from '@/components/section';
import { BasketSwatch } from '@/features/game/components/basket-swatch';
import { DEFAULT_SKIN, paletteFor, SKINS } from '@/features/game/engine/skins';
import { useGameStore } from '@/features/game/store/game-store';
import type { SkinID } from '@/features/game/types/game';

/**
 * Basket Shop — the coin sink. One card per basket with the drawing itself as the product,
 * the price under it, and exactly one action: buy, wear, or "wearing". Coins come from
 * catching eggs, so the shop is never a paywall — it is a reason to play one more run.
 */
export default function ShopScreen() {
  const coins = useGameStore((state) => state.coins);
  const ownedSkins = useGameStore((state) => state.ownedSkins);
  const skin = useGameStore((state) => state.skin);
  const buySkin = useGameStore((state) => state.buySkin);
  const setSkin = useGameStore((state) => state.setSkin);

  const warning = useThemeColor('warning');
  const accentForeground = useThemeColor('accent-foreground');
  const mutedInk = useThemeColor('muted');
  const success = useThemeColor('success');

  const owns = (id: SkinID) => id === DEFAULT_SKIN || ownedSkins.includes(id);

  const wear = (id: SkinID, price: number) => {
    if (owns(id)) {
      setSkin(id);
      Presets.System.selection();
      return;
    }
    if (coins < price) {
      Presets.System.notificationWarning();
      return;
    }
    if (buySkin(id)) Presets.System.notificationSuccess();
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-5 pt-safe-offset-2 pb-safe-offset-22 gap-6">
      <View className="flex-row items-end justify-between">
        <Text className="text-3xl font-bold text-foreground">Basket shop</Text>
        <View className="flex-row items-center gap-1.5 pb-1">
          <Ionicons name="ellipse" size={12} color={warning} />
          <Text className="font-rounded text-lg font-bold text-foreground">{coins}</Text>
        </View>
      </View>

      <Section title="Baskets">
        <View className="gap-3">
          {SKINS.map((entry) => {
            const owned = owns(entry.id);
            const wearing = skin === entry.id;
            const affordable = coins >= entry.price;
            const short = !owned && !affordable;
            return (
              <Card key={entry.id}>
                <View className="flex-row items-center gap-4">
                  <View className="h-16 w-24 items-center justify-center">
                    <BasketSwatch skin={paletteFor(entry.id)} width={84} />
                  </View>
                  <View className="flex-1 gap-0.5">
                    <Text className="text-base font-semibold text-foreground">{entry.name}</Text>
                    <Text className="text-sm text-muted">{entry.blurb}</Text>
                    <Text className="text-xs text-muted">
                      {owned ? 'Owned' : `${entry.price} coins`}
                    </Text>
                  </View>
                </View>

                {wearing ? (
                  <View className="min-h-11 flex-row items-center justify-center gap-2 rounded-xl bg-surface-secondary px-4">
                    <Ionicons name="checkmark" size={16} color={success} />
                    <Text className="text-sm font-semibold text-foreground">Wearing it</Text>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => wear(entry.id, entry.price)}
                    className={
                      short
                        ? 'min-h-11 flex-row items-center justify-center gap-2 rounded-xl bg-surface-secondary px-4'
                        : 'min-h-11 flex-row items-center justify-center gap-2 rounded-xl bg-accent px-4'
                    }>
                    <Ionicons
                      name={owned ? 'swap-horizontal' : 'bag-handle'}
                      size={16}
                      color={short ? mutedInk : accentForeground}
                    />
                    <Text
                      className={
                        short
                          ? 'text-sm font-semibold text-muted'
                          : 'text-sm font-semibold text-accent-foreground'
                      }>
                      {owned ? 'Wear it' : `Buy for ${entry.price}`}
                    </Text>
                  </Pressable>
                )}
                {short ? (
                  <Text className="text-xs text-muted">
                    {`${entry.price - coins} coins short — catch a few more eggs.`}
                  </Text>
                ) : null}
              </Card>
            );
          })}
        </View>
      </Section>

      <Section title="Where coins come from">
        <Card list>
          <How icon="egg-outline" text="Every egg you catch pays coins." />
          <How icon="flame-outline" text="Your streak multiplies the coins too." />
          <How icon="diamond-outline" text="Golden eggs pay five; frost and hearts pay three." />
          <How icon="trash-outline" text="Catching a rotten egg pays nothing." />
        </Card>
      </Section>

      <Text className="px-1 text-xs leading-5 text-muted">
        Coins are earned by playing, not bought: every basket in this shop is reachable.
      </Text>
    </ScrollView>
  );
}

function How({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  const muted = useThemeColor('muted');
  return (
    <View className="flex-row items-center gap-3 py-3" style={{ minHeight: 44 }}>
      <Ionicons name={icon} size={17} color={muted} />
      <Text className="flex-1 text-sm text-foreground">{text}</Text>
    </View>
  );
}
