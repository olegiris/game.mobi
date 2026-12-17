import type { EggSkinID } from '@/features/game/types/game';

/**
 * The shell skins for the plain egg. The special eggs keep their own look: their colour is
 * what tells the player to catch or dodge them, so a skin can never disguise one.
 *
 * `classic` is the original cream egg and is free from the start; the rest are bought with
 * coins. Names and blurbs live in the app's dictionaries, so the shop reads them in the
 * player's language.
 */
export interface EggSkin {
  id: EggSkinID;
  /** Coins it costs. Classic is 0. */
  price: number;
  art: number;
}

export const EGG_SKINS: EggSkin[] = [
  { id: 'classic', price: 0, art: require('@/assets/images/egg/whole.png') },
  { id: 'speckled', price: 80, art: require('@/assets/images/egg/plain-speckled.png') },
  { id: 'ink', price: 160, art: require('@/assets/images/egg/plain-ink.png') },
  { id: 'mint', price: 260, art: require('@/assets/images/egg/plain-mint.png') },
  { id: 'blossom', price: 400, art: require('@/assets/images/egg/plain-blossom.png') },
];

export const DEFAULT_EGG_SKIN: EggSkinID = 'classic';

const EGG_BY_ID = new Map(EGG_SKINS.map((skin) => [skin.id, skin]));

/** An egg skin, or the free one if a saved id ever stops existing. */
export function eggSkinFor(id: EggSkinID): EggSkin {
  return EGG_BY_ID.get(id) ?? EGG_SKINS[0];
}

/** Just the art, for the falling egg — the hot path wants no object spread. */
export function eggArtFor(id: EggSkinID): number {
  return eggSkinFor(id).art;
}
