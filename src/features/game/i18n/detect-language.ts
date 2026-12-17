import type { Language } from '@/features/game/types/game';

const SUPPORTED: readonly Language[] = ['en', 'ru'];

/**
 * The phone's own language, so a Russian phone opens in Russian without anyone hunting for
 * a switch. Hermes ships Intl, which names the locale without a native dependency; anything
 * that is not a language we speak opens in English, and the player can change it in Rules.
 */
export function detectLanguage(): Language {
  const locale = (() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().locale ?? 'en';
    } catch {
      return 'en';
    }
  })();
  const base = locale.toLowerCase().split(/[-_]/)[0];
  return SUPPORTED.find((language) => language === base) ?? 'en';
}
