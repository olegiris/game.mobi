import { Image } from 'expo-image';

import { eggSkinFor } from '@/features/game/engine/egg-skins';
import type { EggSkinID } from '@/features/game/types/game';

/** The egg at shop size: the same sprite the field falls, so a skin is recognisable. */
export function EggSwatch({ skin, size }: { skin: EggSkinID; size: number }) {
  return (
    <Image
      source={eggSkinFor(skin).art}
      style={{ width: size * (549 / 512), height: size }}
      contentFit="contain"
    />
  );
}
