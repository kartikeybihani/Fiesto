import React from "react";
import { Image, ImageProps } from "expo-image";
import { StyleSheet, View, ActivityIndicator } from "react-native";

interface OptimizedImageProps extends Omit<ImageProps, "source"> {
  source: any;
  fallbackSource?: any;
  showLoading?: boolean;
  loadingColor?: string;
  errorComponent?: React.ReactNode;
}

/**
 * Production-ready image component with:
 * - Automatic error handling
 * - Loading states
 * - Fallback images
 * - Optimized caching
 * - Consistent styling
 */
export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  source,
  fallbackSource,
  showLoading = false,
  loadingColor = "#5e18ebff",
  errorComponent,
  style,
  contentFit = "cover",
  priority = "normal",
  cachePolicy = "memory-disk",
  ...props
}) => {
  const [isLoading, setIsLoading] = React.useState(showLoading);
  const [hasError, setHasError] = React.useState(false);

  const handleLoadStart = () => {
    if (showLoading) setIsLoading(true);
    setHasError(false);
  };

  const handleLoadEnd = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  // Use fallback source if main source fails
  const imageSource = hasError && fallbackSource ? fallbackSource : source;

  return (
    <View style={[styles.container, style]}>
      <Image
        source={imageSource}
        style={styles.image}
        contentFit={contentFit}
        priority={priority}
        cachePolicy={cachePolicy}
        onLoadStart={handleLoadStart}
        onLoadEnd={handleLoadEnd}
        onError={handleError}
        {...props}
      />

      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={loadingColor} />
        </View>
      )}

      {hasError && !fallbackSource && errorComponent && (
        <View style={styles.errorContainer}>{errorComponent}</View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  loadingContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.8)",
  },
  errorContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.1)",
  },
});
