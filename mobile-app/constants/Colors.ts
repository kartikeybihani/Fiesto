/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

// Game Category Colors
export const GameCategories = {
  DARE: '#7b1bf7',
  CONFESS: '#da33f7',
  WILDCARD: '#537ce0',
};

// App Color Palette
export const AppColors = {
  // Primary colors
  primaryPurple: '#5A1FD9',
  white: '#FFFFFF',
  transparent: 'transparent',
  
  // Game category colors
  dare: GameCategories.DARE,
  confess: GameCategories.CONFESS,
  wildCard: GameCategories.WILDCARD,
  
  // Text colors
  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(255, 255, 255, 0.9)',
  textTertiary: 'rgba(255, 255, 255, 0.8)',
  
  // Background colors
  background: '#7B1BF7', // More purple
  cardBackground: 'transparent',
  iconBackground: '#FFFFFF',
  
  // Border colors
  border: '#FFFFFF',
};

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};
