/**
 * Centralized image asset management for production
 * Provides type safety and easy asset swapping
 */

export const Images = {
  // App branding
  logo: require('../assets/images/fiesto.png'),
  appLogo: require('../assets/images/fiestoapp.png'),
  logoText: require('../assets/images/fiestologo.png'),
  icon: require('../assets/images/icon.png'),
  
  // Game mode images
  getStarted: require('../assets/images/fiesto-get-started.png'),
  badBlood: require('../assets/images/fiesto-bad-blood.png'),
  twistedSoulmates: require('../assets/images/fiesto-twisted-soulmates.png'),
  outOfPocket: require('../assets/images/fiesto-out-of-pocket.png'),
  mortalCombat: require('../assets/images/fiesto-mortal-combat.png'),
  
  // System images
  adaptiveIcon: require('../assets/images/adaptive-icon.png'),
  favicon: require('../assets/images/favicon.png'),
  splashIcon: require('../assets/images/splash-icon.png'),
} as const;

// Type for image keys (useful for dynamic image loading)
export type ImageKey = keyof typeof Images;

// Helper function for getting images dynamically
export const getImage = (key: ImageKey) => Images[key];

// Image preloading for better performance
export const preloadImages = () => {
  // Preload critical images that appear on first screens
  const criticalImages = [
    Images.logo,
    Images.getStarted,
  ];
  
  return criticalImages;
};