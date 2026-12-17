import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { type ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Presets } from 'react-native-pulsar';

import { Card } from '@/components/card';
import { Pressable } from '@/components/pressable';
import { Section } from '@/components/section';
import { BasketSwatch } from '@/features/game/components/basket-swatch';
import { EggSwatch } from '@/features/game/components/egg-swatch';
import { DEFAULT_EGG_SKIN, EGG_SKINS } from '@/features/game/engine/egg-skins';
import { DEFAULT_SKIN, paletteFor, SKINS } from '@/features/game/engine/skins';
import { useStrings } from '@/features/game/i18n/use-strings';
import { useGameStore } from '@/features/game/store/game-store';
import type { EggSkinID, SkinID } from '@/features/game/types/game';

/**
 * Shop — the coin sink. Two shelves, baskets and eggs, each one card with the thing itself
 * drawn as the product and exactly one action: buy, wear, or "you're wearing it". Coins come
 * from catching eggs, so nothing here is a paywall — it is a reason to play one more run.
 */
export default function ShopScreen() {
  const coins = useGameStore((state) => state.coins);
  const ownedSkins = useGameStore((state) => state.ownedSkins);
  const skin = useGameStore((state) => state.skin);
  const buySkin = useGameStore((state) => state.buySkin);
  const setSkin = useGameStore((state) => state.setSkin);
  const ownedEggs = useGameStore((state) => state.ownedEggs);
  const eggSkin = useGameStore((state) => state.eggSkin);
  const buyEggSkin = useGameStore((state) => state.buyEggSkin);
  const setEggSkin = useGameStore((state) => state.setEggSkin);
  const t = useStrings();

  const warning = useThemeColor('warning');

  const ownsBasket = (id: SkinID) => id === DEFAULT_SKIN || ownedSkins.includes(id);
  const ownsEgg = (id: EggSkinID) => id === DEFAULT_EGG_SKIN || ownedEggs.includes(id);

  const wearBasket = (id: SkinID, price: number) => {
    if (ownsBasket(id)) {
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

  const wearEgg = (id: EggSkinID, price: number) => {
    if (ownsEgg(id)) {
      setEggSkin(id);
      Presets.System.selection();
      return;
    }
    if (coins < price) {
      Presets.System.notificationWarning();
      return;
    }
    if (buyEggSkin(id)) Presets.System.notificationSuccess();
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-5 pt-safe-offset-2 pb-safe-offset-22 gap-6">
      <View className="flex-row items-end justify-between">
        <Text className="text-3xl font-bold text-foreground">{t.shop.title}</Text>
        <View className="flex-row items-center gap-1.5 pb-1">
          <Ionicons name="ellipse" size={12} color={warning} />
          <Text className="font-rounded text-lg font-bold text-foreground">{coins}</Text>
        </View>
      </View>

      <Section title={t.shop.baskets}>
        <View className="gap-3">
          {SKINS.map((entry) => (
            <ShopCard
              key={entry.id}
              preview={<BasketSwatch skin={paletteFor(entry.id)} width={84} />}
              name={t.baskets[entry.id].name}
              blurb={t.baskets[entry.id].blurb}
              price={entry.price}
              coins={coins}
              owned={ownsBasket(entry.id)}
              wearing={skin === entry.id}
              onPress={() => wearBasket(entry.id, entry.price)}
            />
          ))}
        </View>
      </Section>

      <Section title={t.shop.eggs}>
        <View className="gap-3">
          {EGG_SKINS.map((entry) => (
            <ShopCard
              key={entry.id}
              preview={<EggSwatch skin={entry.id} size={54} />}
              name={t.eggSkins[entry.id].name}
              blurb={t.eggSkins[entry.id].blurb}
              price={entry.price}
              coins={coins}
              owned={ownsEgg(entry.id)}
              wearing={eggSkin === entry.id}
              onPress={() => wearEgg(entry.id, entry.price)}
            />
          ))}
        </View>
      </Section>

      <Section title={t.shop.whereCoins}>
        <Card list>
          <How icon="egg-outline" text={t.shop.howCatch} />
          <How icon="flame-outline" text={t.shop.howStreak} />
          <How icon="diamond-outline" text={t.shop.howKinds} />
          <How icon="trash-outline" text={t.shop.howRotten} />
        </Card>
      </Section>

      <Text className="px-1 text-xs leading-5 text-muted">{t.shop.footer}</Text>
    </ScrollView>
  );
}

type ShopCardProps = {
  preview: ReactNode;
  name: string;
  blurb: string;
  price: number;
  coins: number;
  owned: boolean;
  wearing: boolean;
  onPress: () => void;
};

/** One item in the shop: the drawing, the words, the price, and one action. */
function ShopCard({
  preview,
  name,
  blurb,
  price,
  coins,
  owned,
  wearing,
  onPress,
}: ShopCardProps) {
  const accentForeground = useThemeColor('accent-foreground');
  const mutedInk = useThemeColor('muted');
  const success = useThemeColor('success');
  const t = useStrings();

  const affordable = coins >= price;
  const short = !owned && !affordable;

  return (
    <Card>
      <View className="flex-row items-center gap-4">
        <View className="h-16 w-24 items-center justify-center">{preview}</View>
        <View className="flex-1 gap-0.5">
          <Text className="text-base font-semibold text-foreground">{name}</Text>
          <Text className="text-sm text-muted">{blurb}</Text>
          <Text className="text-xs text-muted">
            {owned ? t.shop.owned : t.shop.coinPrice(price)}
          </Text>
        </View>
      </View>

      {wearing ? (
        <View className="min-h-11 flex-row items-center justify-center gap-2 rounded-xl bg-surface-secondary px-4">
          <Ionicons name="checkmark" size={16} color={success} />
          <Text className="text-sm font-semibold text-foreground">{t.shop.wearingIt}</Text>
        </View>
      ) : (
        <Pressable
          onPress={onPress}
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
            {owned ? t.shop.wearIt : t.shop.buyFor(price)}
          </Text>
        </Pressable>
      )}
      {short ? (
        <Text className="text-xs text-muted">{t.shop.short(price - coins)}</Text>
      ) : null}
    </Card>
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
