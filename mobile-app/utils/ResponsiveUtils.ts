import { Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');

// Platform detection
export const isAndroid = Platform.OS === 'android';
export const isIOS = Platform.OS === 'ios';

// Base dimensions for iPhone X (baseline)
const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

// Device size categories for both iOS and Android
export const DEVICE_SIZES = {
  // iOS specific
  IPHONE_SE_1: height <= 568, // iPhone SE 1st gen (4 inch)
  IPHONE_SE_2_3: height > 568 && height <= 667, // iPhone SE 2nd/3rd gen, 6/7/8 (4.7 inch)
  IPHONE_678_PLUS: height > 667 && height <= 736, // iPhone 6/7/8 Plus (5.5 inch)
  IPHONE_X_XS_11PRO: height > 736 && height <= 812, // iPhone X/XS/11 Pro (5.8 inch)
  IPHONE_XR_11_12_13_14: height > 812 && height <= 844, // iPhone XR/11/12/13/14 (6.1 inch)
  IPHONE_12_13_14PRO: height > 844 && height <= 926, // iPhone 12/13/14 Pro (6.1 inch)
  IPHONE_PRO_MAX: height > 926, // iPhone Pro Max models (6.7 inch)
  
  // Cross-platform size categories
  VERY_SMALL: height < 650,
  SMALL: height >= 650 && height < 750,
  MEDIUM: height >= 750 && height < 850,
  LARGE: height >= 850 && height < 950,
  VERY_LARGE: height >= 950,
  NARROW: width < 375,
  WIDE: width >= 414,
};

// Screen size utilities (cross-platform)
export const isVerySmallScreen = DEVICE_SIZES.VERY_SMALL;
export const isSmallScreen = DEVICE_SIZES.SMALL;
export const isMediumScreen = DEVICE_SIZES.MEDIUM;
export const isLargeScreen = DEVICE_SIZES.LARGE;
export const isVeryLargeScreen = DEVICE_SIZES.VERY_LARGE;
export const isNarrowScreen = DEVICE_SIZES.NARROW;
export const isWideScreen = DEVICE_SIZES.WIDE;

// Platform-specific font family mapping with weight support
export const getFontFamily = (fontName: string, weight?: string) => {
  let baseFontName = fontName;
  
  // Handle different weights by using the appropriate font file
  if (weight) {
    const weightMap: { [key: string]: string } = {
      "100": "Thin",
      "200": "ExtraLight",
      "300": "Light",
      "400": "Regular",
      "500": "Medium",
      "600": "SemiBold",
      "700": "Bold",
      "800": "ExtraBold",
      "900": "Black",
      thin: "Thin",
      extralight: "ExtraLight",
      light: "Light",
      regular: "Regular",
      medium: "Medium",
      semibold: "SemiBold",
      bold: "Bold",
      extrabold: "ExtraBold",
      black: "Black",
    };
    
    const weightSuffix = weightMap[weight.toLowerCase()];
    if (weightSuffix) {
      // Only apply weight suffix to Catamaran font
      if (fontName.toLowerCase() === "catamaran") {
        baseFontName = `Catamaran-${weightSuffix}`;
      }
      // For CarterOne, we don't apply weight suffix since it only has Regular variant
    }
  }
  
  // Handle platform-specific font naming
  if (isAndroid) {
    // Android: remove hyphens from font names
    return baseFontName.replace(/-/g, "");
  } else {
    // iOS: keep hyphens in font names
    return baseFontName;
  }
};

// Responsive scaling functions (cross-platform)
export const getResponsiveSize = (baseSize: number, scalingFactor: number = 1): number => {
  // iOS specific scaling
  if (isIOS) {
    if (DEVICE_SIZES.IPHONE_SE_1) return baseSize * 0.7 * scalingFactor;
    if (DEVICE_SIZES.IPHONE_SE_2_3) return baseSize * 0.8 * scalingFactor;
    if (DEVICE_SIZES.IPHONE_678_PLUS) return baseSize * 0.9 * scalingFactor;
    if (DEVICE_SIZES.IPHONE_X_XS_11PRO) return baseSize * 1.0 * scalingFactor;
    if (DEVICE_SIZES.IPHONE_XR_11_12_13_14) return baseSize * 1.1 * scalingFactor;
    if (DEVICE_SIZES.IPHONE_12_13_14PRO) return baseSize * 1.15 * scalingFactor;
    if (DEVICE_SIZES.IPHONE_PRO_MAX) return baseSize * 1.2 * scalingFactor;
  }
  
  // Android and cross-platform scaling
  if (isVerySmallScreen) return baseSize * 0.75 * scalingFactor;
  if (isSmallScreen) return baseSize * 0.85 * scalingFactor;
  if (isMediumScreen) return baseSize * 1.0 * scalingFactor;
  if (isLargeScreen) return baseSize * 1.1 * scalingFactor;
  if (isVeryLargeScreen) return baseSize * 1.2 * scalingFactor;
  
  return baseSize * scalingFactor;
};

export const getResponsiveFontSize = (baseSize: number): number => {
  const screenRatio = Math.min(width / BASE_WIDTH, height / BASE_HEIGHT);
  const scaledSize = baseSize * screenRatio;
  const minSize = baseSize * 0.75;
  const maxSize = baseSize * 1.3;
  return Math.min(Math.max(scaledSize, minSize), maxSize);
};

export const getResponsiveSpacing = (baseSpacing: number): number => {
  // iOS specific spacing
  if (isIOS) {
    if (DEVICE_SIZES.IPHONE_SE_1) return baseSpacing * 0.6;
    if (DEVICE_SIZES.IPHONE_SE_2_3) return baseSpacing * 0.7;
    if (DEVICE_SIZES.IPHONE_678_PLUS) return baseSpacing * 0.8;
    if (DEVICE_SIZES.IPHONE_X_XS_11PRO) return baseSpacing * 1.0;
    if (DEVICE_SIZES.IPHONE_XR_11_12_13_14) return baseSpacing * 1.1;
    if (DEVICE_SIZES.IPHONE_12_13_14PRO) return baseSpacing * 1.2;
    if (DEVICE_SIZES.IPHONE_PRO_MAX) return baseSpacing * 1.3;
  }
  
  // Android and cross-platform spacing
  if (isVerySmallScreen) return baseSpacing * 0.7;
  if (isSmallScreen) return baseSpacing * 0.85;
  if (isMediumScreen) return baseSpacing * 1.0;
  if (isLargeScreen) return baseSpacing * 1.15;
  if (isVeryLargeScreen) return baseSpacing * 1.3;
  
  return baseSpacing;
};

export const getResponsiveHeight = (baseHeight: number): number => {
  // iOS specific height scaling
  if (isIOS) {
    if (DEVICE_SIZES.IPHONE_SE_1) return baseHeight * 0.8;
    if (DEVICE_SIZES.IPHONE_SE_2_3) return baseHeight * 0.85;
    if (DEVICE_SIZES.IPHONE_678_PLUS) return baseHeight * 0.9;
    if (DEVICE_SIZES.IPHONE_X_XS_11PRO) return baseHeight * 1.0;
    if (DEVICE_SIZES.IPHONE_XR_11_12_13_14) return baseHeight * 1.05;
    if (DEVICE_SIZES.IPHONE_12_13_14PRO) return baseHeight * 1.1;
    if (DEVICE_SIZES.IPHONE_PRO_MAX) return baseHeight * 1.15;
  }
  
  // Android and cross-platform height scaling
  if (isVerySmallScreen) return baseHeight * 0.8;
  if (isSmallScreen) return baseHeight * 0.9;
  if (isMediumScreen) return baseHeight * 1.0;
  if (isLargeScreen) return baseHeight * 1.1;
  if (isVeryLargeScreen) return baseHeight * 1.2;
  
  return baseHeight;
};

// Platform-specific card spacing for Android
export const getCardSpacing = (baseSpacing: number = 4): number => {
  if (!isAndroid) return getResponsiveSpacing(baseSpacing); // iOS uses standard responsive spacing
  
  // Android device size categories with larger spacing
  if (isVerySmallScreen) return getResponsiveSpacing(baseSpacing * 2); // 8
  if (isSmallScreen) return getResponsiveSpacing(baseSpacing * 2.5); // 10
  if (isMediumScreen) return getResponsiveSpacing(baseSpacing * 3); // 12
  if (isLargeScreen) return getResponsiveSpacing(baseSpacing * 3.5); // 14
  if (isVeryLargeScreen) return getResponsiveSpacing(baseSpacing * 4); // 16
  
  return getResponsiveSpacing(baseSpacing * 3); // Default for Android
};

// Utility scaling functions
export const scale = (size: number): number => (width / BASE_WIDTH) * size;
export const verticalScale = (size: number): number => (height / BASE_HEIGHT) * size;
export const moderateScale = (size: number, factor: number = 0.25): number =>
  size + (scale(size) - size) * factor;

// Minimum touch target size for accessibility
export const MIN_TOUCH_SIZE = 44;

// Standardized responsive dimensions
export const getResponsiveDimensions = () => {
  const scale = Math.min(width / BASE_WIDTH, height / BASE_HEIGHT);
  
  return {
    // Logo and image sizing
    logoHeight: Math.min(height * 0.31, (height / BASE_HEIGHT) * 240),
    logoWidth: Math.min(height * 0.31, (height / BASE_HEIGHT) * 240) * (300 / 220),
    
    // Input and button sizing
    inputHeight: Math.max(44, 50 * scale),
    buttonHeight: Math.max(44, 48 * scale),
    
    // Font sizes
    fontSize: {
      small: Math.max(12, 13 * scale),
      regular: Math.max(14, 16 * scale),
      medium: Math.max(16, 18 * scale),
      large: Math.max(18, 20 * scale),
      xlarge: Math.max(20, 24 * scale),
      title: Math.max(24, 28 * scale),
    },
    
    // Spacing
    spacing: {
      xs: Math.max(2, 4 * scale),
      small: Math.max(4, 6 * scale),
      medium: Math.max(8, 10 * scale),
      large: Math.max(12, 16 * scale),
      xlarge: Math.max(16, 20 * scale),
    },
    
    // Border radius
    borderRadius: {
      small: 6,
      medium: 10,
      large: 12,
      xlarge: 16,
    },
    
    // Padding
    padding: {
      horizontal: Math.max(16, 20 * scale),
      vertical: Math.max(12, 16 * scale),
    },
  };
};

// Device-specific adjustments
export const getDeviceAdjustments = () => {
  return {
    // Smaller screens need more compact layouts
    isCompact: isVerySmallScreen || isSmallScreen,
    
    // Larger screens can accommodate more content
    isExpanded: isLargeScreen || isVeryLargeScreen,
    
    // Narrow screens need adjusted horizontal spacing
    needsHorizontalAdjustment: isNarrowScreen,
    
    // Wide screens can use more horizontal space
    canUseWideLayout: isWideScreen,
    
    // Platform-specific adjustments
    isAndroid,
    isIOS,
  };
};

export default {
  getResponsiveSize,
  getResponsiveFontSize,
  getResponsiveSpacing,
  getResponsiveHeight,
  getResponsiveDimensions,
  getDeviceAdjustments,
  getFontFamily,
  getCardSpacing,
  scale,
  verticalScale,
  moderateScale,
  MIN_TOUCH_SIZE,
  DEVICE_SIZES,
  isAndroid,
  isIOS,
}; 