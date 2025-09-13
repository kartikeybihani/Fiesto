import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  Animated,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { AppColors } from "../constants/Colors";
import PurchasesService from "../utils/PurchasesService";
import PerformanceManager from "../utils/PerformanceManager";
import {
  getResponsiveSize,
  getResponsiveHeight,
  getResponsiveFontSize,
  getResponsiveSpacing,
  getFontFamily,
} from "../utils/ResponsiveUtils";

const { width, height } = Dimensions.get("window");

export default function GameOverScreen() {
  const router = useRouter();
  const [isPaidUser, setIsPaidUser] = useState(false);

  // Enhanced animation refs with proper cleanup
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const neonGlowAnim = useRef(new Animated.Value(0)).current;
  const morphAnim = useRef(new Animated.Value(0)).current;
  const particleAnim1 = useRef(new Animated.Value(0)).current;
  const particleAnim2 = useRef(new Animated.Value(0)).current;
  const particleAnim3 = useRef(new Animated.Value(0)).current;
  const waveAnim = useRef(new Animated.Value(0)).current;
  const buttonScaleAnim = useRef(new Animated.Value(1)).current;

  // Performance manager
  const performanceManager = PerformanceManager.getInstance();
  const screenId = "gameover";

  // Cleanup animations
  const cleanupAnimations = useCallback(() => {
    performanceManager.cleanupScreenAnimations(screenId);
  }, [performanceManager]);

  useEffect(() => {
    startEnhancedAnimations();
    startButtonAnimation();
    checkSubscriptionStatus();

    // Cleanup on unmount
    return () => {
      cleanupAnimations();
    };
  }, [cleanupAnimations]);

  const checkSubscriptionStatus = async () => {
    try {
      const purchasesService = PurchasesService.getInstance();
      const status = await purchasesService.getSubscriptionStatus();
      setIsPaidUser(status.isActive);
    } catch (error) {
      console.error("Error checking subscription status:", error);
      setIsPaidUser(false);
    }
  };

  const startEnhancedAnimations = useCallback(() => {
    // Cleanup previous animations
    cleanupAnimations();

    // Fade in with delay
    const fadeAnimation = Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1200,
      useNativeDriver: true,
    });
    fadeAnimation.start();
    performanceManager.registerAnimation(screenId, fadeAnimation);

    // Scale up with smooth, elegant bounce
    const scaleAnimation = Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 60,
      friction: 8,
      useNativeDriver: true,
    });
    scaleAnimation.start();
    performanceManager.registerAnimation(screenId, scaleAnimation);

    // Continuous rotation - reduced frequency
    const rotateAnimation = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 3000, // Increased from 2000
        useNativeDriver: true,
      })
    );
    rotateAnimation.start();
    performanceManager.registerAnimation(screenId, rotateAnimation);

    // Neon glow effect - reduced frequency
    const neonAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(neonGlowAnim, {
          toValue: 1,
          duration: 2000, // Increased from 1500
          useNativeDriver: true,
        }),
        Animated.timing(neonGlowAnim, {
          toValue: 0.3,
          duration: 2000, // Increased from 1500
          useNativeDriver: true,
        }),
      ])
    );
    neonAnimation.start();
    performanceManager.registerAnimation(screenId, neonAnimation);

    // Morphing animation - reduced frequency
    const morphAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(morphAnim, {
          toValue: 1,
          duration: 4000, // Increased from 3000
          useNativeDriver: true,
        }),
        Animated.timing(morphAnim, {
          toValue: 0,
          duration: 4000, // Increased from 3000
          useNativeDriver: true,
        }),
      ])
    );
    morphAnimation.start();
    performanceManager.registerAnimation(screenId, morphAnimation);

    // Reduced particle animations - only 3 instead of 5
    const particle1Animation = Animated.loop(
      Animated.sequence([
        Animated.timing(particleAnim1, {
          toValue: 1,
          duration: 2500, // Increased from 2000
          useNativeDriver: true,
        }),
        Animated.timing(particleAnim1, {
          toValue: 0,
          duration: 2500, // Increased from 2000
          useNativeDriver: true,
        }),
      ])
    );
    particle1Animation.start();
    performanceManager.registerAnimation(screenId, particle1Animation);

    const particle2Animation = Animated.loop(
      Animated.sequence([
        Animated.timing(particleAnim2, {
          toValue: 1,
          duration: 3000, // Increased from 2500
          useNativeDriver: true,
        }),
        Animated.timing(particleAnim2, {
          toValue: 0,
          duration: 3000, // Increased from 2500
          useNativeDriver: true,
        }),
      ])
    );
    particle2Animation.start();
    performanceManager.registerAnimation(screenId, particle2Animation);

    const particle3Animation = Animated.loop(
      Animated.sequence([
        Animated.timing(particleAnim3, {
          toValue: 1,
          duration: 2200, // Increased from 1800
          useNativeDriver: true,
        }),
        Animated.timing(particleAnim3, {
          toValue: 0,
          duration: 2200, // Increased from 1800
          useNativeDriver: true,
        }),
      ])
    );
    particle3Animation.start();
    performanceManager.registerAnimation(screenId, particle3Animation);

    // Wave animation - reduced frequency
    const waveAnimation = Animated.loop(
      Animated.timing(waveAnim, {
        toValue: 1,
        duration: 5000, // Increased from 4000
        useNativeDriver: true,
      })
    );
    waveAnimation.start();
    performanceManager.registerAnimation(screenId, waveAnimation);
  }, [cleanupAnimations, performanceManager]);

  const startButtonAnimation = useCallback(() => {
    const buttonAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(buttonScaleAnim, {
          toValue: 1.06,
          duration: 800, // Increased from 600
          useNativeDriver: true,
        }),
        Animated.timing(buttonScaleAnim, {
          toValue: 1,
          duration: 800, // Increased from 600
          useNativeDriver: true,
        }),
      ])
    );
    buttonAnimation.start();
    performanceManager.registerAnimation(screenId, buttonAnimation);
  }, [performanceManager]);

  const handleScreenPress = useCallback(() => {
    if (isPaidUser) {
      router.push("/home");
    } else {
      router.push("/mainpaywall");
    }
  }, [isPaidUser, router]);

  const handlePlayAgain = useCallback(() => {
    if (isPaidUser) {
      router.push("/home");
    } else {
      router.push("/mainpaywall");
    }
  }, [isPaidUser, router]);

  const rotateInterpolation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const morphInterpolation = morphAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <Animated.View style={styles.container}>
      <TouchableOpacity
        style={styles.touchableArea}
        onPress={handleScreenPress}
        activeOpacity={1}
      >
        {/* Background and animated elements (zIndex: 0) */}
        <Animated.View style={styles.backgroundLayer} pointerEvents="none">
          {/* Animated gradient background */}
          <Animated.View
            style={[
              styles.gradientBackground,
              {
                opacity: fadeAnim,
              },
            ]}
          />

          {/* Morphing background shapes */}
          <Animated.View
            style={[
              styles.morphShape1,
              {
                opacity: fadeAnim,
                transform: [
                  { rotate: rotateInterpolation },
                  {
                    scale: morphInterpolation.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.5],
                    }),
                  },
                ],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.morphShape2,
              {
                opacity: fadeAnim,
                transform: [
                  { rotate: rotateInterpolation },
                  {
                    scale: morphInterpolation.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1.2, 0.8],
                    }),
                  },
                ],
              },
            ]}
          />

          {/* Wave effect */}
          <Animated.View
            style={[
              styles.waveEffect,
              {
                opacity: fadeAnim,
                transform: [
                  {
                    translateY: waveAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -20],
                    }),
                  },
                ],
              },
            ]}
          />

          {/* Reduced particle system - only 3 particles */}
          <Animated.View
            style={[
              styles.particle1,
              {
                opacity: particleAnim1,
                transform: [
                  {
                    translateY: particleAnim1.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -100],
                    }),
                  },
                  {
                    translateX: particleAnim1.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 50],
                    }),
                  },
                  { rotate: rotateInterpolation },
                ],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.particle2,
              {
                opacity: particleAnim2,
                transform: [
                  {
                    translateY: particleAnim2.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -80],
                    }),
                  },
                  {
                    translateX: particleAnim2.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -40],
                    }),
                  },
                  { rotate: rotateInterpolation },
                ],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.particle3,
              {
                opacity: particleAnim3,
                transform: [
                  {
                    translateY: particleAnim3.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -120],
                    }),
                  },
                  {
                    translateX: particleAnim3.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 30],
                    }),
                  },
                  { rotate: rotateInterpolation },
                ],
              },
            ]}
          />

          {/* Floating neon elements - reduced to 2 */}
          <Animated.View
            style={[
              styles.neonElement1,
              {
                opacity: fadeAnim,
                transform: [
                  {
                    translateY: morphAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -40],
                    }),
                  },
                  {
                    translateX: morphAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 30],
                    }),
                  },
                  { rotate: rotateInterpolation },
                ],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.neonElement2,
              {
                opacity: fadeAnim,
                transform: [
                  {
                    translateY: morphAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 50],
                    }),
                  },
                  {
                    translateX: morphAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -25],
                    }),
                  },
                  { rotate: rotateInterpolation },
                ],
              },
            ]}
          />

          {/* Energy field effect */}
          <Animated.View
            style={[
              styles.energyField,
              {
                opacity: neonGlowAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.1, 0.3],
                }),
                transform: [{ rotate: rotateInterpolation }],
              },
            ]}
          />
        </Animated.View>

        {/* Foreground content (zIndex: 1) */}
        <Animated.View style={styles.foregroundLayer} pointerEvents="box-none">
          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <Animated.View style={styles.gameOverContainer}>
              <Text style={styles.gameOverText}>GAME</Text>
              <Text style={styles.gameOverText}>OVER</Text>
            </Animated.View>

            {/* Play Again Button */}
            <Animated.View
              style={[
                styles.buttonContainer,
                {
                  opacity: fadeAnim,
                  transform: [{ scale: buttonScaleAnim }],
                },
              ]}
            >
              <TouchableOpacity
                style={styles.playAgainButton}
                onPress={handlePlayAgain}
              >
                <Text
                  style={styles.playAgainButtonText}
                  numberOfLines={1}
                  adjustsFontSizeToFit={true}
                  minimumFontScale={0.8}
                >
                  PLAY AGAIN
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.primaryPurple,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  touchableArea: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  backgroundLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  foregroundLayer: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  gradientBackground: {
    position: "absolute",
    width: width * 2,
    height: height * 2,
    borderRadius: width,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    top: -height * 0.5,
    left: -width * 0.5,
  },
  morphShape1: {
    position: "absolute",
    width: width * 1.8,
    height: width * 1.8,
    borderRadius: width * 0.9,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    top: -width * 0.4,
    left: -width * 0.4,
  },
  morphShape2: {
    position: "absolute",
    width: width * 1.4,
    height: width * 1.4,
    borderRadius: width * 0.7,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    bottom: -width * 0.2,
    right: -width * 0.2,
  },
  waveEffect: {
    position: "absolute",
    width: width * 1.6,
    height: width * 1.6,
    borderRadius: width * 0.8,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.1)",
    top: -width * 0.3,
    left: -width * 0.3,
  },
  energyField: {
    position: "absolute",
    width: width * 1.2,
    height: width * 1.2,
    borderRadius: width * 0.6,
    borderWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.2)",
    top: -width * 0.1,
    left: -width * 0.1,
  },
  content: {
    alignItems: "center",
    justifyContent: "center",
  },
  gameOverContainer: {
    alignItems: "center",
    marginBottom: getResponsiveSpacing(20),
    paddingVertical: getResponsiveSpacing(20),
    paddingHorizontal: getResponsiveSpacing(20),
    paddingTop: getResponsiveSpacing(30),
  },
  gameOverText: {
    fontSize: getResponsiveFontSize(64),
    fontFamily: getFontFamily("Catamaran", "600"),
    color: AppColors.white,
    textAlign: "center",
    lineHeight: getResponsiveFontSize(80),
    letterSpacing: getResponsiveSize(2),
    fontWeight: "900",
  },
  subTextContainer: {
    alignItems: "center",
  },
  subText: {
    fontSize: getResponsiveFontSize(24),
    fontFamily: getFontFamily("Catamaran", "500"),
    color: AppColors.white,
    textAlign: "center",
    marginBottom: getResponsiveSpacing(8),
    letterSpacing: getResponsiveSize(1),
  },
  subText2: {
    fontSize: getResponsiveFontSize(18),
    fontFamily: getFontFamily("Catamaran", "400"),
    color: AppColors.white,
    textAlign: "center",
    letterSpacing: getResponsiveSize(0.5),
  },
  particle1: {
    position: "absolute",
    width: 25,
    height: 25,
    borderRadius: 12.5,
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    top: 200,
    left: 60,
  },
  particle2: {
    position: "absolute",
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "rgba(255, 255, 255, 0.5)",
    top: 250,
    right: 100,
  },
  particle3: {
    position: "absolute",
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    bottom: 200,
    left: 120,
  },
  particle4: {
    position: "absolute",
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(255, 255, 255, 0.45)",
    top: 300,
    right: 40,
  },
  particle5: {
    position: "absolute",
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.35)",
    bottom: 150,
    right: 80,
  },
  neonElement1: {
    position: "absolute",
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
    top: 150,
    left: 50,
  },
  neonElement2: {
    position: "absolute",
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.4)",
    top: 450,
    right: 80,
  },
  neonElement3: {
    position: "absolute",
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    borderWidth: 2.5,
    borderColor: "rgba(255, 255, 255, 0.25)",
    bottom: 300,
    right: 30,
  },
  buttonContainer: {
    alignItems: "center",
    marginTop: getResponsiveSpacing(20), // Reduced from 40
    marginBottom: getResponsiveSpacing(20),
  },
  playAgainButton: {
    backgroundColor: AppColors.primaryPurple,
    borderRadius: getResponsiveSize(16),
    height: getResponsiveHeight(70),
    width: "100%",
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: AppColors.primaryPurple,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 5,
    paddingHorizontal: getResponsiveSpacing(10),
  },
  disabledButton: {
    opacity: 0.6,
  },
  playAgainButtonText: {
    color: "#fff",
    fontSize: getResponsiveFontSize(28),
    fontFamily: getFontFamily("Catamaran", "900"),
    letterSpacing: 1.5,
    textAlign: "center",
  },
});
