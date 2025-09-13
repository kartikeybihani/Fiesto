import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  Animated,
  Dimensions,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { AppColors, Colors } from "../constants/Colors";
import { Images } from "../constants/Images";
import PurchasesService, {
  RevenueCatSubscription,
  SubscriptionStatus,
} from "../utils/PurchasesService";
import { useFocusEffect } from "@react-navigation/native";
import testPromotionalOffers from "../utils/testPromotionalOffers";
import { formatIntroPeriod } from "../utils/formatUtils";
import {
  getResponsiveSpacing,
  getResponsiveSize,
  getResponsiveFontSize,
  getResponsiveHeight,
  getFontFamily,
  DEVICE_SIZES,
  isAndroid,
  isLargeScreen,
  isVeryLargeScreen,
  isMediumScreen,
} from "../utils/ResponsiveUtils";

const { width, height } = Dimensions.get("window");

// Use shared ResponsiveUtils (mirrors mainpaywall)

export default function PaywallScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] =
    useState<SubscriptionStatus>({ isActive: false });
  const [isInitialized, setIsInitialized] = useState(false);
  const [weeklySubscription, setWeeklySubscription] =
    useState<RevenueCatSubscription | null>(null);

  // Animation ref for start button
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    startPopAnimation();
    initializeRevenueCat();
  }, []);

  // Check subscription status when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      checkSubscriptionStatus();
    }, [])
  );

  const initializeRevenueCat = async () => {
    try {
      const purchasesService = PurchasesService.getInstance();
      const initialized = await purchasesService.initialize();

      if (initialized) {
        setIsInitialized(true);
        await loadWeeklySubscription();
        await checkSubscriptionStatus();
      } else {
        setIsInitialized(false);
      }
    } catch (error: any) {
      console.error("Error initializing RevenueCat:", error);
      setIsInitialized(false);
    }
  };

  const loadWeeklySubscription = async () => {
    try {
      const purchasesService = PurchasesService.getInstance();
      const subscriptions = await purchasesService.getAvailableSubscriptions();

      if (subscriptions && subscriptions.length > 0) {
        // Find weekly subscription
        const weekly = subscriptions.find((sub) =>
          sub.product.identifier.toLowerCase().includes("weekly")
        );
        setWeeklySubscription(weekly || null);

        // Check for promotional offers for weekly subscription
        if (weekly) {
          const promotionalOffers = await purchasesService.getPromotionalOffers(
            weekly.product.identifier
          );
          const isEligible =
            await purchasesService.checkPromotionalOfferEligibility(
              weekly.product.identifier
            );

          if (__DEV__) {
            console.log("Weekly subscription promotional offer check:", {
              productId: weekly.product.identifier,
              hasIntroPrice: !!weekly.product.introPrice,
              promotionalOffersCount: promotionalOffers.length,
              isEligible,
            });
          }
        }
      }
    } catch (error: any) {
      console.error("Error loading weekly subscription:", error);
    }
  };

  const checkSubscriptionStatus = async () => {
    try {
      const purchasesService = PurchasesService.getInstance();
      const status = await purchasesService.getSubscriptionStatus();
      setSubscriptionStatus(status);

      // If user has active subscription, redirect to onboarding
      if (status.isActive) {
        console.log("Pushing to onboarding 4");
        router.replace("/onboarding");
      }
    } catch (error: any) {
      console.error("Error checking subscription status:", error);
    }
  };

  const startPopAnimation = () => {
    // Button pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.08,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const handleStart = async () => {
    if (!isInitialized || !weeklySubscription) {
      // If RevenueCat not initialized, show error and stay on paywall
      Alert.alert(
        "Service Unavailable",
        "Payment service is currently unavailable. Please try again later or contact support.",
        [{ text: "OK" }]
      );
      return;
    }

    try {
      setIsLoading(true);

      const purchasesService = PurchasesService.getInstance();
      await purchasesService.purchaseSubscription(
        weeklySubscription.product.identifier
      );

      // Refresh subscription status
      await checkSubscriptionStatus();

      // Navigate to onboarding on successful purchase
      console.log("Pushing to onboarding 1");
      router.replace("/onboarding");
    } catch (error: any) {
      // Handle user cancellation - stay on paywall screen
      if (error.userCancelled) {
        console.log("Purchase cancelled - staying on paywall");
        return;
      }
      // For other errors, error alert is already shown by the service
      console.log("Purchase error - staying on paywall");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestore = async () => {
    if (!isInitialized) {
      // If RevenueCat not initialized, show error and stay on paywall
      Alert.alert(
        "Service Unavailable",
        "Payment service is currently unavailable. Please try again later or contact support.",
        [{ text: "OK" }]
      );
      return;
    }

    try {
      setIsLoading(true);

      const purchasesService = PurchasesService.getInstance();
      const restored = await purchasesService.restorePurchases();

      if (restored) {
        // Refresh subscription status
        await checkSubscriptionStatus();
        // Navigation will happen in checkSubscriptionStatus if active
      }
    } catch (error: any) {
      // Error alert is already shown by the service
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    console.log("Pushing to onboarding 3");
    router.push("/onboarding");
  };

  const handleTermsPress = () => {
    Linking.openURL("https://www.fiesto.app/terms");
  };

  const handlePrivacyPress = () => {
    Linking.openURL("https://www.fiesto.app/privacy");
  };

  const handleDebugTest = async () => {
    if (__DEV__) {
      console.log("Running promotional offer test...");
      await testPromotionalOffers();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      {/* Close Button */}
      <TouchableOpacity
        style={styles.closeButton}
        onPress={handleClose}
        activeOpacity={0.7}
      >
        <Text
          style={{
            fontSize: getResponsiveSize(isAndroid ? 28 : 22),
            color: "#666",
            opacity: isAndroid ? 0.35 : 0.5,
            fontFamily: getFontFamily("Catamaran"),
            textAlign: "center",
            textAlignVertical: "center",
            includeFontPadding: false,
          }}
        >
          ✕
        </Text>
      </TouchableOpacity>

      <View style={styles.content}>
        {/* Logo Section */}
        <View style={styles.logoSection}>
          <View style={styles.logoContainer}>
            <Image
              source={Images.logo}
              style={styles.logo}
              contentFit="contain"
              priority="high"
              cachePolicy="memory-disk"
            />
          </View>
        </View>

        {/* Title */}
        <Text
          style={styles.title}
          numberOfLines={2}
          adjustsFontSizeToFit={true}
          minimumFontScale={0.8}
        >
          Want more Spice?
        </Text>

        {/* Features */}
        <View style={styles.featuresSectionRedesigned}>
          <View style={styles.featureRowCentered}>
            <View style={styles.iconContainerCentered}>
              <Ionicons
                name="game-controller"
                size={getResponsiveSize(18)}
                color="#999999"
              />
            </View>
            <Text style={styles.featureTextCentered}>Access All Games</Text>
          </View>
          <View style={styles.featureRowCentered}>
            <View style={styles.iconContainerCentered}>
              <Ionicons
                name="checkmark-circle"
                size={getResponsiveSize(18)}
                color="#999999"
              />
            </View>
            <Text style={styles.featureTextCentered}>Cancel Anytime</Text>
          </View>
          <View style={styles.featureRowCentered}>
            <View style={styles.iconContainerCentered}>
              <Ionicons
                name="star"
                size={getResponsiveSize(18)}
                color="#999999"
              />
            </View>
            <Text style={styles.featureTextCentered}>Exclusive Content</Text>
          </View>
        </View>

        {/* Spacer - Flexible spacing */}
        <View style={styles.spacerSmall} />

        {/* Pricing */}
        <Text
          style={styles.pricing}
          numberOfLines={2}
          adjustsFontSizeToFit={true}
          minimumFontScale={0.8}
        >
          {(() => {
            if (weeklySubscription?.product.introPrice) {
              const introPrice = weeklySubscription.product.introPrice;
              if (introPrice.price === 0) {
                // Free trial
                return `Free for ${formatIntroPeriod(introPrice.period)}${
                  introPrice.cycles > 1 ? ` (${introPrice.cycles} cycles)` : ""
                }, then ${weeklySubscription.product.priceString} per week`;
              } else {
                // Discounted intro price
                return `${introPrice.priceString} for ${formatIntroPeriod(
                  introPrice.period
                )}${
                  introPrice.cycles > 1 ? ` (${introPrice.cycles} cycles)` : ""
                }, then ${weeklySubscription.product.priceString} per week`;
              }
            }

            // Fallback to original pricing
            return weeklySubscription
              ? `Free for 3 days, then ${weeklySubscription.product.priceString} per week`
              : "Free for 3 days, then $3.49 per week";
          })()}
        </Text>

        {/* Start Button */}
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <TouchableOpacity
            style={[styles.startButton, isLoading && styles.disabledButton]}
            onPress={handleStart}
            disabled={isLoading}
          >
            <Text
              style={styles.startButtonText}
              numberOfLines={1}
              adjustsFontSizeToFit={true}
              minimumFontScale={0.8}
            >
              {isLoading ? "PROCESSING..." : "START"}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity onPress={handleRestore} disabled={isLoading}>
            <Text
              style={[styles.restoreText, isLoading && styles.disabledText]}
              numberOfLines={1}
              adjustsFontSizeToFit={true}
              minimumFontScale={0.8}
            >
              Restore Previous Purchases
            </Text>
          </TouchableOpacity>

          <View style={styles.legalContainer}>
            <TouchableOpacity onPress={handleTermsPress}>
              <Text
                style={styles.legalText}
                numberOfLines={1}
                adjustsFontSizeToFit={true}
                minimumFontScale={0.8}
              >
                Terms of Use
              </Text>
            </TouchableOpacity>
            <Text style={styles.dot}> • </Text>
            <TouchableOpacity onPress={handlePrivacyPress}>
              <Text
                style={styles.legalText}
                numberOfLines={1}
                adjustsFontSizeToFit={true}
                minimumFontScale={0.8}
              >
                Privacy Policy
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#5e17eb10",
  },
  closeButton: {
    position: "absolute",
    top: getResponsiveSpacing(
      isAndroid
        ? DEVICE_SIZES.IPHONE_SE_1
          ? 30
          : DEVICE_SIZES.IPHONE_SE_2_3
          ? 40
          : DEVICE_SIZES.IPHONE_PRO_MAX
          ? 35
          : 35
        : DEVICE_SIZES.IPHONE_SE_1
        ? 25
        : DEVICE_SIZES.IPHONE_SE_2_3
        ? 35
        : DEVICE_SIZES.IPHONE_PRO_MAX
        ? 30
        : 30
    ),
    right: isAndroid
      ? DEVICE_SIZES.IPHONE_SE_1
        ? 25
        : DEVICE_SIZES.IPHONE_SE_2_3
        ? 25
        : DEVICE_SIZES.IPHONE_PRO_MAX
        ? 15
        : 20
      : DEVICE_SIZES.IPHONE_SE_1
      ? 20
      : DEVICE_SIZES.IPHONE_SE_2_3
      ? 20
      : DEVICE_SIZES.IPHONE_PRO_MAX
      ? 10
      : 15,
    zIndex: 1000,
    width: getResponsiveSize(isAndroid ? 40 : 36),
    height: getResponsiveSize(isAndroid ? 40 : 36),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: getResponsiveSize(isAndroid ? 20 : 18),
    // backgroundColor: "rgba(255, 255, 255, 0.95)",
    // borderWidth: 1,
    // borderColor: "rgba(0, 0, 0, 0.05)",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    ...(Platform.OS === "ios" ? { elevation: 5 } : { elevation: 0 }),
  },
  content: {
    flex: 1,
    paddingHorizontal: getResponsiveSpacing(24),
    paddingTop:
      getResponsiveSpacing(
        DEVICE_SIZES.IPHONE_SE_1 ? 40 : DEVICE_SIZES.IPHONE_SE_2_3 ? 50 : 60
      ) + (isAndroid ? getResponsiveSpacing(22) : 0),
    paddingBottom:
      getResponsiveSpacing(
        DEVICE_SIZES.IPHONE_SE_1 ? 10 : DEVICE_SIZES.IPHONE_SE_2_3 ? 15 : 20
      ) + (isAndroid ? getResponsiveSpacing(12) : 0),
    justifyContent: "space-between",
  },
  logoSection: {
    alignItems: "center",
    marginTop: getResponsiveSpacing(
      isAndroid
        ? isVeryLargeScreen
          ? 30
          : isLargeScreen
          ? 38
          : isMediumScreen
          ? 54
          : 12
        : 10
    ), // move logo down a bit more on large Android
    marginBottom: getResponsiveSpacing(
      DEVICE_SIZES.IPHONE_SE_1 ? 5 : DEVICE_SIZES.IPHONE_SE_2_3 ? 8 : 10
    ),
    minHeight: getResponsiveHeight(
      isAndroid
        ? isVeryLargeScreen
          ? 120
          : DEVICE_SIZES.IPHONE_SE_1
          ? 80
          : DEVICE_SIZES.IPHONE_SE_2_3
          ? 90
          : 100
        : DEVICE_SIZES.IPHONE_SE_1
        ? 80
        : DEVICE_SIZES.IPHONE_SE_2_3
        ? 90
        : 100
    ),
  },
  logoContainer: {
    width: getResponsiveSize(
      DEVICE_SIZES.IPHONE_SE_1 ? 90 : DEVICE_SIZES.IPHONE_SE_2_3 ? 110 : 120
    ),
    height: getResponsiveSize(
      DEVICE_SIZES.IPHONE_SE_1 ? 90 : DEVICE_SIZES.IPHONE_SE_2_3 ? 110 : 120
    ),
    borderRadius: getResponsiveSize(20),
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: getResponsiveSize(
      DEVICE_SIZES.IPHONE_SE_1 ? 80 : DEVICE_SIZES.IPHONE_SE_2_3 ? 95 : 105
    ),
    height: getResponsiveSize(
      DEVICE_SIZES.IPHONE_SE_1 ? 80 : DEVICE_SIZES.IPHONE_SE_2_3 ? 95 : 105
    ),
    borderRadius: getResponsiveSize(20),
    marginBottom: getResponsiveSpacing(
      DEVICE_SIZES.IPHONE_SE_1 ? 0 : DEVICE_SIZES.IPHONE_SE_2_3 ? 20 : 30
    ),
  },
  title: {
    fontSize: getResponsiveFontSize(
      DEVICE_SIZES.IPHONE_SE_1 ? 24 : DEVICE_SIZES.IPHONE_SE_2_3 ? 27 : 29
    ),
    color: Colors.light.text,
    textAlign: "center",
    marginBottom: getResponsiveSpacing(
      DEVICE_SIZES.IPHONE_SE_1 ? 4 : DEVICE_SIZES.IPHONE_SE_2_3 ? 6 : 8
    ), // reduce space between title and features
    marginTop: getResponsiveSpacing(-20), // ensure not cut off
    fontFamily: getFontFamily("Catamaran", "700"),
    lineHeight: getResponsiveFontSize(
      DEVICE_SIZES.IPHONE_SE_1 ? 30 : DEVICE_SIZES.IPHONE_SE_2_3 ? 34 : 40
    ),
  },
  features: {
    marginBottom: getResponsiveSpacing(
      DEVICE_SIZES.IPHONE_SE_1 ? 5 : DEVICE_SIZES.IPHONE_SE_2_3 ? 10 : 15 // reduced gap between features
    ),
    alignItems: "center",
    minHeight: getResponsiveHeight(
      DEVICE_SIZES.IPHONE_SE_1 ? 90 : DEVICE_SIZES.IPHONE_SE_2_3 ? 110 : 120 // slightly reduced
    ),
    justifyContent: "space-evenly",
    width: "100%",
  },
  feature: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: getResponsiveSpacing(2), // reduce gap between features
    width: "100%",
    minHeight: getResponsiveHeight(28),
    paddingHorizontal: getResponsiveSpacing(20),
  },
  iconContainer: {
    width: getResponsiveSize(44),
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: {
    fontSize: getResponsiveFontSize(
      DEVICE_SIZES.IPHONE_SE_1 ? 13 : DEVICE_SIZES.IPHONE_SE_2_3 ? 14 : 15
    ),
    color: Colors.light.text,
    letterSpacing: 0.5,
    fontFamily: getFontFamily("Catamaran", "400"),
    textAlign: "left",
    marginLeft: getResponsiveSpacing(16),
    flex: 1,
    maxWidth: getResponsiveSize(140),
  },
  featureIcon: {
    // Icons are sized through the getResponsiveSize function above
  },
  spacer: {
    flex: DEVICE_SIZES.IPHONE_SE_1
      ? 0.05
      : DEVICE_SIZES.IPHONE_SE_2_3
      ? 0.2
      : 0.6,
    minHeight: getResponsiveSpacing(
      DEVICE_SIZES.IPHONE_SE_1 ? 1 : DEVICE_SIZES.IPHONE_SE_2_3 ? 3 : 8
    ),
    maxHeight: getResponsiveSpacing(
      DEVICE_SIZES.IPHONE_SE_1 ? 10 : DEVICE_SIZES.IPHONE_SE_2_3 ? 20 : 35
    ),
  },
  pricing: {
    fontSize: getResponsiveFontSize(
      DEVICE_SIZES.IPHONE_SE_1 ? 12 : DEVICE_SIZES.IPHONE_SE_2_3 ? 13 : 14
    ),
    color: AppColors.primaryPurple,
    textAlign: "center",
    // Add margin above pricing text
    marginTop: getResponsiveSpacing(6),
    ...(isAndroid && (isLargeScreen || isVeryLargeScreen)
      ? { marginTop: getResponsiveSpacing(isVeryLargeScreen ? 18 : 12) }
      : {}),
    marginBottom: getResponsiveSpacing(-28),
    ...(isAndroid && (isLargeScreen || isVeryLargeScreen)
      ? { marginBottom: getResponsiveSpacing(isVeryLargeScreen ? -42 : -26) }
      : {}),
    letterSpacing: 0.2,
    fontFamily: getFontFamily("Catamaran", "400"),
    paddingHorizontal: getResponsiveSpacing(16),
    lineHeight: getResponsiveFontSize(18),
  },
  startButton: {
    backgroundColor: AppColors.primaryPurple,
    borderRadius: getResponsiveSize(12),
    height: getResponsiveHeight(
      isAndroid
        ? isVeryLargeScreen
          ? 80
          : isLargeScreen
          ? 75
          : DEVICE_SIZES.IPHONE_SE_1
          ? 55
          : DEVICE_SIZES.IPHONE_SE_2_3
          ? 65
          : 72
        : DEVICE_SIZES.IPHONE_SE_1
        ? 55
        : DEVICE_SIZES.IPHONE_SE_2_3
        ? 65
        : 72
    ),
    width: "90%",
    maxWidth: getResponsiveSize(
      isAndroid ? (isVeryLargeScreen ? 380 : 320) : 320
    ),
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: getResponsiveSpacing(
      isAndroid
        ? isVeryLargeScreen
          ? 12
          : isLargeScreen
          ? 10
          : DEVICE_SIZES.IPHONE_SE_1
          ? 5
          : DEVICE_SIZES.IPHONE_SE_2_3
          ? 10
          : 15
        : DEVICE_SIZES.IPHONE_SE_1
        ? 5
        : DEVICE_SIZES.IPHONE_SE_2_3
        ? 10
        : 15
    ),
    shadowColor: AppColors.primaryPurple,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
    paddingHorizontal: getResponsiveSpacing(10),
  },
  disabledButton: {
    opacity: 0.6,
  },
  startButtonText: {
    color: AppColors.white,
    fontSize: getResponsiveFontSize(
      DEVICE_SIZES.IPHONE_SE_1 ? 27 : DEVICE_SIZES.IPHONE_SE_2_3 ? 32 : 36
    ),
    letterSpacing: 0.8,
    fontFamily: getFontFamily("Catamaran", "900"),
    textAlign: "center",
  },
  footer: {
    alignItems: "center",
    paddingHorizontal: getResponsiveSpacing(10),
    marginTop: getResponsiveSpacing(
      DEVICE_SIZES.IPHONE_SE_1 ? 5 : DEVICE_SIZES.IPHONE_SE_2_3 ? 10 : 15
    ),
    // Move footer content up on Android to avoid navbar overlap
    ...(isAndroid
      ? { marginBottom: getResponsiveSpacing(isVeryLargeScreen ? 40 : 32) }
      : {}),
  },
  restoreText: {
    fontSize: getResponsiveFontSize(10),
    color: Colors.light.icon,
    fontFamily: getFontFamily("Catamaran", "400"),
    marginBottom: getResponsiveSpacing(4),
    textAlign: "center",
  },
  disabledText: {
    opacity: 0.5,
  },
  legalContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
  },
  legalText: {
    fontSize: getResponsiveFontSize(10),
    color: Colors.light.icon,
    fontFamily: getFontFamily("Catamaran", "400"),
    opacity: 0.8,
    textAlign: "center",
  },
  dot: {
    fontSize: getResponsiveFontSize(10),
    color: Colors.light.icon,
    opacity: 0.8,
    marginHorizontal: getResponsiveSpacing(4),
  },
  featuresSectionRedesigned: {
    marginBottom: getResponsiveSpacing(
      isAndroid ? (isVeryLargeScreen ? 10 : isLargeScreen ? 6 : 2) : 2
    ), // reduce space below features, slightly more space on large Android
    marginTop: getResponsiveSpacing(
      isAndroid ? (isVeryLargeScreen ? 0 : -2) : -2
    ), // reduce space above features but avoid negative on very large Android
    width: "100%",
    alignItems: "center",
    minHeight: getResponsiveHeight(90),
    justifyContent: "space-evenly",
  },
  featureRowCentered: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    minHeight: getResponsiveHeight(28),
    paddingHorizontal: getResponsiveSpacing(20),
    marginBottom: getResponsiveSpacing(-10),
    marginLeft: getResponsiveSpacing(20),
  },
  iconContainerCentered: {
    width: getResponsiveSize(44),
    alignItems: "center",
    justifyContent: "center",
  },
  featureTextCentered: {
    fontSize: getResponsiveFontSize(15),
    color: "#999999",
    fontFamily: getFontFamily("Catamaran", "600"),
    textAlign: "left",
    flex: 1,
    maxWidth: getResponsiveSize(140),
  },
  spacerSmall: {
    minHeight: getResponsiveSpacing(0), // move pricing and button up
    maxHeight: getResponsiveSpacing(2),
  },
});
