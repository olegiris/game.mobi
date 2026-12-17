import { SkinColors, type SkinPalette } from '@/constants/theme';
import type { SkinID } from '@/features/game/types/game';

/**
 * A basket skin: its price and which palette in the theme's skin table it wears. The
 * colours live in src/constants/theme.ts (the one file allowed raw colours), so the shop's
 * swatch and the field's basket are guaranteed to be the same basket. The shop's words for
 * each basket live in the app's dictionaries.
 */
export interface Skin {
  id: SkinID;
  /** Coins it costs. The wicker basket is the original and is free from the start. */
  price: number;
}

/** The shop, in the order it is shown: the free original first, the pricey ones last. */
export const SKINS: Skin[] = [
  {
    id: 'wicker',
    price: 0,
  },
  {
    id: 'ink',
    price: 60,
  },
  {
    id: 'moss',
    price: 120,
  },
  {
    id: 'ember',
    price: 200,
  },
  {
    id: 'shell',
    price: 320,
  },
  {
    id: 'yolk',
    price: 500,
  },
];

export const DEFAULT_SKIN: SkinID = 'wicker';

const BY_ID = new Map(SKINS.map((skin) => [skin.id, skin]));

/** A skin, or the free one if a saved id ever stops existing. */
export function skinFor(id: SkinID): Skin {
  return BY_ID.get(id) ?? SKINS[0];
}

/** The colours a skin wears — always the theme's table, so the shop and the field match. */
export function paletteFor(id: SkinID): SkinPalette {
  return SkinColors[id] ?? SkinColors[DEFAULT_SKIN];
}
