import { useGameStore } from '@/features/game/store/game-store';
import { en, type Dictionary } from '@/features/game/i18n/en';
import { ru } from '@/features/game/i18n/ru';
import type { Language } from '@/features/game/types/game';

const DICTIONARIES: Record<Language, Dictionary> = { en, ru };

/** The dictionary for a language, with English as the guaranteed fallback. */
export function dictionaryFor(language: Language): Dictionary {
  return DICTIONARIES[language] ?? en;
}

/**
 * The app's words for the language the player chose. Every screen and component reads
 * its copy through this, so switching language re-renders the whole app and nothing is
 * left in the old one.
 */
export function useStrings(): Dictionary {
  const language = useGameStore((state) => state.language);
  return dictionaryFor(language);
}
