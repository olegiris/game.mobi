/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/**
 * Basket skins. These are the one place beside the tokens that carries colour: a skin IS a
 * palette, and the basket reads them through native style props rather than className, the
 * same exception the native tab bar's tint uses. The shop, the field and the swatch all
 * read from here, so a skin never drifts between the place you buy it and the place you see it.
 */
export interface SkinPalette {
  slats: [string, string];
  trim: string;
  /** The pool of light under the basket — a solid colour, faded out by a gradient. */
  glow: string;
}

export const SkinColors: Record<string, SkinPalette> = {
  wicker: { slats: ['#D9C77E', '#B9A45F'], trim: '#F5B133', glow: '#FFC75E' },
  ink: { slats: ['#2D2A33', '#1B1920'], trim: '#EDE7DC', glow: '#F6F2EA' },
  moss: { slats: ['#5C7A52', '#3F5A39'], trim: '#C9A24B', glow: '#A8CE8E' },
  ember: { slats: ['#B4552F', '#8A3A22'], trim: '#F0B44A', glow: '#E87E4E' },
  shell: { slats: ['#F3EADB', '#DCCFBB'], trim: '#C9B79A', glow: '#FAF4E8' },
  yolk: { slats: ['#F5C044', '#D99A1E'], trim: '#FFF0C2', glow: '#FFD060' },
};


export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
