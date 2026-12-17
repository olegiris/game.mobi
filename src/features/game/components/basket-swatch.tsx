import { View } from 'react-native';

import type { SkinPalette } from '@/constants/theme';

const SLATS = 7;

type BasketSwatchProps = {
  skin: SkinPalette;
  /** CSS width in px, so the shop can show the same drawing at a small size. */
  width: number;
};

/**
 * The basket at shop size: the same slat pattern the field draws, scaled down to a
 * thumbnail so a skin is recognisable before it is bought.
 */
export function BasketSwatch({ skin, width }: BasketSwatchProps) {
  const height = Math.round(width * 0.52);
  return (
    <View className="items-center" style={{ width }}>
      <View
        className="rounded-full"
        style={{ width, height: 4, backgroundColor: skin.trim }}
      />
      <View
        className="flex-row overflow-hidden rounded-b-2xl"
        style={{ width, height }}>
        {Array.from({ length: SLATS }).map((_, i) => (
          <View
            key={i}
            className="flex-1"
            style={{ backgroundColor: skin.slats[i % 2] }}
          />
        ))}
      </View>
      <View
        className="rounded-full"
        style={{ width: width * 0.92, height: 3, backgroundColor: skin.trim, opacity: 0.7 }}
      />
    </View>
  );
}
