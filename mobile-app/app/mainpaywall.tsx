import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFocusEffect } from "@react-navigation/native";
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
import PerformanceManager from "../utils/PerformanceManager";
import testPromotionalOffers from "../utils/testPromotionalOffers";
import { formatIntroPeriod } from "../utils/formatUtils";
import {
  getFontFamily,
  getResponsiveSpacing,
  getResponsiveSize,
  getResponsiveFontSize,
  getResponsiveHeight,
  isAndroid,
  isLargeScreen,
  isVeryLargeScreen,
  DEVICE_SIZES,
} from "../utils/ResponsiveUtils";

const { width, height } = Dimensions.get("window");

// All responsive utilities are now imported from ResponsiveUtils

interface PricingTier {
  id: string;
  title: string;
  price: string;
  period?: string;
  originalPrice?: string;
  badge?: string;
  badgeColor?: string;
  features: string[];
  isPopular?: boolean;
  savings?: string;
  // RevenueCat specific fields
  packageIdentifier?: string;
  productIdentifier?: string;
}

const pricingTiers: PricingTier[] = [
  {
    id: "weekly",
    title: "WEEKLY",
    price: "$3.49",
    period: "per week",
    features: [],
  },
  {
    id: "monthly",
    title: "MONTHLY",
    price: "$9.99",
    originalPrice: "$13.96",
    badge: "MOST POPULAR",
    badgeColor: "#FF6B6B",
    features: [],
    isPopular: true,
    savings: "Save 28%",
  },
  {
    id: "yearly",
    title: "YEARLY",
    price: "$44.99",
    originalPrice: "$119.88",
    badge: "BEST VALUE",
    badgeColor: "#4ECB71",
    features: [],
    savings: "Save 67%",
  },
];

export default function MainPaywallScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTier, setSelectedTier] = useState("weekly");

  // RevenueCat state management
  const [availableSubscriptions, setAvailableSubscriptions] = useState<
    RevenueCatSubscription[]
  >([]);
  const [subscriptionStatus, setSubscriptionStatus] =
    useState<SubscriptionStatus>({ isActive: false });
  const [isInitialized, setIsInitialized] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const [actualPricingTiers, setActualPricingTiers] =
    useState<PricingTier[]>(pricingTiers);

  // Animation refs with proper cleanup
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0.7)).current;

  // Performance manager
  const performanceManager = PerformanceManager.getInstance();
  const screenId = "mainpaywall";

  // Cleanup animations
  const cleanupAnimations = useCallback(() => {
    performanceManager.cleanupScreenAnimations(screenId);
  }, [performanceManager]);

  useEffect(() => {
    initializeRevenueCat();
    startAnimations();

    // Cleanup on unmount
    return () => {
      cleanupAnimations();
    };
  }, [cleanupAnimations]);

  // Refresh subscription status when screen comes into focus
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
        setInitError(null);

        // Load subscription offerings
        await loadSubscriptions();

        // Check current subscription status
        await checkSubscriptionStatus();
      } else {
        setInitError("RevenueCat not configured. Using fallback pricing.");
        setIsInitialized(false);
      }
    } catch (error: any) {
      console.error("Error initializing RevenueCat:", error);
      setInitError(`Initialization failed: ${error.message}`);
      setIsInitialized(false);
    }
  };

  // Platform detection for Android-specific responsive tweaks

  const loadSubscriptions = async () => {
    try {
      const purchasesService = PurchasesService.getInstance();
      const subscriptions = await purchasesService.getAvailableSubscriptions();

      if (subscriptions && subscriptions.length > 0) {
        setAvailableSubscriptions(subscriptions);

        // Convert RevenueCat subscriptions to pricing tiers
        const updatedTiers = convertSubscriptionsToPricingTiers(subscriptions);
        setActualPricingTiers(updatedTiers);

        // Check for promotional offers for weekly subscription
        const weeklySubscription = subscriptions.find((sub) =>
          sub.product.identifier.toLowerCase().includes("weekly")
        );

        if (weeklySubscription) {
          const promotionalOffers = await purchasesService.getPromotionalOffers(
            weeklySubscription.product.identifier
          );
          const isEligible =
            await purchasesService.checkPromotionalOfferEligibility(
              weeklySubscription.product.identifier
            );

          if (__DEV__) {
            console.log("Weekly subscription promotional offer check:", {
              productId: weeklySubscription.product.identifier,
              hasIntroPrice: !!weeklySubscription.product.introPrice,
              promotionalOffersCount: promotionalOffers.length,
              isEligible,
            });
          }
        }
      }
    } catch (error: any) {
      console.error("Error loading subscriptions:", error);
    }
  };

  const checkSubscriptionStatus = async () => {
    try {
      const purchasesService = PurchasesService.getInstance();
      const status = await purchasesService.getSubscriptionStatus();
      setSubscriptionStatus(status);

      // If user has active subscription, redirect to home
      if (status.isActive) {
        router.replace("/home");
      }
    } catch (error: any) {
      console.error("Error checking subscription status:", error);
    }
  };

  const convertSubscriptionsToPricingTiers = (
    subscriptions: RevenueCatSubscription[]
  ): PricingTier[] => {
    const updatedTiers = [...pricingTiers];

    subscriptions.forEach((subscription) => {
      const productId = subscription.product.identifier.toLowerCase();

      // Map RevenueCat subscriptions to our pricing tiers
      let tierIndex = -1;
      if (productId.includes("weekly")) {
        tierIndex = updatedTiers.findIndex((tier) => tier.id === "weekly");
      } else if (productId.includes("monthly")) {
        tierIndex = updatedTiers.findIndex((tier) => tier.id === "monthly");
      } else if (productId.includes("yearly")) {
        tierIndex = updatedTiers.findIndex((tier) => tier.id === "yearly");
      }

      if (tierIndex !== -1) {
        updatedTiers[tierIndex] = {
          ...updatedTiers[tierIndex],
          price: subscription.product.priceString,
          packageIdentifier: subscription.identifier,
          productIdentifier: subscription.product.identifier,
        };
      }
    });

    return updatedTiers;
  };

  // IAP functionality removed - paywall disabled

  const startAnimations = useCallback(() => {
    // Cleanup previous animations
    cleanupAnimations();

    // Pulse animation for popular badge - reduced frequency
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1200, // Increased from 1000
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200, // Increased from 1000
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();
    performanceManager.registerAnimation(screenId, pulseAnimation);

    // Button pulse animation - reduced frequency
    const scaleAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.08,
          duration: 900, // Increased from 700
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 900, // Increased from 700
          useNativeDriver: true,
        }),
      ])
    );
    scaleAnimation.start();
    performanceManager.registerAnimation(screenId, scaleAnimation);

    // Glow animation for logo - reduced frequency
    const glowAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 4000, // Increased from 3000
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.7,
          duration: 4000, // Increased from 3000
          useNativeDriver: true,
        }),
      ])
    );
    glowAnimation.start();
    performanceManager.registerAnimation(screenId, glowAnimation);
  }, [cleanupAnimations, performanceManager]);

  const handlePurchase = async () => {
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

      const selectedPricingTier = actualPricingTiers.find(
        (tier) => tier.id === selectedTier
      );

      if (!selectedPricingTier?.productIdentifier) {
        throw new Error("No product identifier found for selected tier");
      }

      const purchasesService = PurchasesService.getInstance();
      await purchasesService.purchaseSubscription(
        selectedPricingTier.productIdentifier
      );

      // Refresh subscription status
      await checkSubscriptionStatus();

      // Navigate to home only on successful purchase
      router.replace("/home");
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

  const handleClose = useCallback(() => {
    router.replace("/home");
  }, [router]);

  const handleTermsPress = useCallback(() => {
    Linking.openURL("https://www.fiesto.app/terms");
  }, []);

  const handlePrivacyPress = useCallback(() => {
    Linking.openURL("https://www.fiesto.app/privacy");
  }, []);

  const handleDebugTest = useCallback(async () => {
    if (__DEV__) {
      console.log("Running promotional offer test...");
      await testPromotionalOffers();
    }
  }, []);

  const renderPricingCard = useCallback(
    (tier: PricingTier) => {
      const isSelected = selectedTier === tier.id;
      const cardStyle = isSelected
        ? [styles.pricingCard, styles.selectedCard]
        : styles.pricingCard;

      return (
        <TouchableOpacity
          key={tier.id}
          style={cardStyle}
          onPress={() => setSelectedTier(tier.id)}
          activeOpacity={0.9}
        >
          <View style={styles.cardHeader}>
            <Text
              style={[
                styles.tierTitle,
                isSelected
                  ? styles.selectedTierTitle
                  : styles.unselectedTierTitle,
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit={true}
              minimumFontScale={0.8}
            >
              {tier.title}
            </Text>
          </View>
        </TouchableOpacity>
      );
    },
    [selectedTier]
  );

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

      {/* Content container: remove Animated.View and use View instead, remove fadeAnim and slideAnim */}
      <View style={[styles.content]}>
        {/* Header Section */}
        <View style={styles.headerSection}>
          <View style={styles.logoContainer}>
            <View style={styles.logoInnerContainer}>
              <Image
                source={Images.logo}
                style={styles.logo}
                contentFit="contain"
                priority="high"
                cachePolicy="memory-disk"
              />
            </View>
          </View>
        </View>

        {/* Features Section */}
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

        {/* Pricing Cards */}
        <View style={styles.pricingContainer}>
          {actualPricingTiers.map(renderPricingCard)}
        </View>

        {/* Bottom Section - Pricing Text + Button + Footer */}
        <View style={styles.bottomSection}>
          {/* Pricing Text */}
          <View style={styles.pricingTextContainer}>
            <Text style={styles.pricingText}>
              {(() => {
                const selectedPricingTier = actualPricingTiers.find(
                  (t) => t.id === selectedTier
                );
                const price = selectedPricingTier?.price || "$0.00";

                // Check if the selected tier has intro pricing (free trial)
                const selectedSubscription = availableSubscriptions.find(
                  (sub) =>
                    sub.product.identifier ===
                    selectedPricingTier?.productIdentifier
                );

                if (selectedSubscription?.product.introPrice) {
                  const introPrice = selectedSubscription.product.introPrice;
                  if (introPrice.price === 0) {
                    // Free trial
                    return `Free for ${formatIntroPeriod(introPrice.period)}${
                      introPrice.cycles > 1
                        ? ` (${introPrice.cycles} cycles)`
                        : ""
                    }, then ${price} per ${
                      selectedTier === "weekly"
                        ? "week"
                        : selectedTier === "monthly"
                        ? "month"
                        : "year"
                    }`;
                  } else {
                    // Discounted intro price
                    return `${introPrice.priceString} for ${formatIntroPeriod(
                      introPrice.period
                    )}${
                      introPrice.cycles > 1
                        ? ` (${introPrice.cycles} cycles)`
                        : ""
                    }, then ${price} per ${
                      selectedTier === "weekly"
                        ? "week"
                        : selectedTier === "monthly"
                        ? "month"
                        : "year"
                    }`;
                  }
                }

                // Fallback to original pricing
                if (selectedTier === "weekly") {
                  return `Free for 3 days, then ${price} per week`;
                } else if (selectedTier === "monthly") {
                  return `${price} per month`;
                } else if (selectedTier === "yearly") {
                  return `${price} per year`;
                }
                return price;
              })()}
            </Text>
          </View>

          {/* Purchase Button */}
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity
              style={[
                styles.purchaseButton,
                isLoading && styles.disabledButton,
              ]}
              onPress={handlePurchase}
              disabled={isLoading}
            >
              <Text
                style={styles.purchaseButtonText}
                numberOfLines={1}
                adjustsFontSizeToFit={true}
                minimumFontScale={0.8}
              >
                {isLoading ? "PROCESSING..." : "CONTINUE"}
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
    paddingHorizontal: getResponsiveSpacing(20),
    paddingTop:
      getResponsiveSpacing(
        DEVICE_SIZES.IPHONE_SE_1 ? 40 : DEVICE_SIZES.IPHONE_SE_2_3 ? 50 : 60
      ) + (isAndroid ? getResponsiveSpacing(22) : 0),
    paddingBottom:
      getResponsiveSpacing(20) + (isAndroid ? getResponsiveSpacing(12) : 0),
  },
  headerSection: {
    alignItems: "center",
    marginBottom: getResponsiveSpacing(15),
    marginTop: isAndroid ? getResponsiveSpacing(0) : getResponsiveSpacing(-20),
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
    marginBottom: getResponsiveSpacing(-10),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginTop: isAndroid ? getResponsiveSpacing(28) : getResponsiveSpacing(10),
    ...(Platform.OS === "ios" ? { elevation: 2 } : { elevation: 0 }),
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
      DEVICE_SIZES.IPHONE_SE_1 ? 20 : DEVICE_SIZES.IPHONE_SE_2_3 ? 35 : 50
    ),
  },
  gradientGlow: {
    position: "absolute",
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: getResponsiveSize(20),
    opacity: 0.2,
  },
  gradientGlow2: {
    position: "absolute",
    top: -5,
    left: -5,
    right: -5,
    bottom: -5,
    borderRadius: getResponsiveSize(20),
    opacity: 0.1,
  },
  logoInnerContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: getResponsiveFontSize(24),
    color: Colors.light.text,
    textAlign: "center",
    fontFamily: getFontFamily("Catamaran", "700"),
  },
  featuresSection: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center", // Ensure all children are centered
    marginBottom: getResponsiveSpacing(20),
    paddingHorizontal: getResponsiveSpacing(20),
    marginTop: getResponsiveSpacing(5),
    width: "100%",
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start", // Align items to the start
    // alignSelf: "center", // Removed to allow full width
    marginBottom: getResponsiveSpacing(-5),
    width: "100%", // Make row take full width
  },
  featureIconContainer: {
    width: getResponsiveSize(32),
    height: getResponsiveSize(32),
    borderRadius: getResponsiveSize(16),
    justifyContent: "center",
    alignItems: "center",
    marginRight: getResponsiveSpacing(10),
    shadowColor: AppColors.primaryPurple,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  featureText: {
    fontSize: getResponsiveFontSize(14),
    color: "#999999",
    textAlign: "left",
    fontFamily: getFontFamily("Catamaran", "500"),
    lineHeight: getResponsiveFontSize(18),
    flex: 1, // Ensures all texts start at the same point
  },
  pricingContainer: {
    flex: 1,
    justifyContent: "center",
    marginTop: getResponsiveSpacing(
      isAndroid ? (isVeryLargeScreen ? 60 : isLargeScreen ? 70 : 80) : 5
    ),
    marginBottom: getResponsiveSpacing(
      isAndroid ? (isVeryLargeScreen ? 50 : isLargeScreen ? 60 : 70) : 5
    ),
    minHeight: getResponsiveHeight(
      isAndroid ? (isVeryLargeScreen ? 200 : 180) : 180
    ), // Ensure minimum space for cards
  },
  bottomSection: {
    marginTop: getResponsiveSpacing(isAndroid ? -10 : 5),
  },
  pricingTextContainer: {
    alignItems: "center",
    marginBottom: getResponsiveSpacing(8),
    marginTop: isAndroid ? getResponsiveSpacing(0) : 0,
    paddingHorizontal: getResponsiveSpacing(10),
  },
  pricingText: {
    fontSize: getResponsiveFontSize(12),
    color: AppColors.primaryPurple,
    textAlign: "center",
    fontFamily: getFontFamily("Catamaran", "400"),
    lineHeight: getResponsiveFontSize(16),
  },
  pricingCard: {
    backgroundColor: "#fff",
    borderRadius: getResponsiveSize(12),
    paddingHorizontal: getResponsiveSpacing(
      isAndroid ? (isVeryLargeScreen ? 20 : 16) : 16
    ),
    paddingVertical: getResponsiveSpacing(
      isAndroid ? (isVeryLargeScreen ? 16 : 12) : 12
    ),
    marginBottom: getResponsiveSpacing(8),
    alignSelf: "center",
    width: isAndroid ? (isVeryLargeScreen ? "75%" : "70%") : "70%",
    maxWidth: isAndroid ? (isVeryLargeScreen ? 300 : 250) : 250, // Responsive maximum width constraint
    borderWidth: 1.5,
    borderColor: "#e9ecef",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    minHeight: getResponsiveHeight(
      isAndroid ? (isVeryLargeScreen ? 60 : 50) : 50
    ),
    // Ensure proper spacing and prevent overflow
    overflow: "hidden",
  },
  selectedCard: {
    borderColor: AppColors.primaryPurple,
    shadowColor: AppColors.primaryPurple,
    shadowOpacity: 0.2,
    backgroundColor: "#F3F0FF",
  },
  selectedTierTitle: {
    color: AppColors.primaryPurple,
  },
  unselectedTierTitle: {
    color: Colors.light.icon,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flex: 1,
    width: "100%",
    paddingHorizontal: getResponsiveSpacing(4),
    height: "100%",
  },
  tierTitle: {
    fontSize: getResponsiveFontSize(16),
    color: Colors.light.text,
    fontFamily: getFontFamily("Catamaran", "600"),
    textAlign: "center",
    textAlignVertical: "center",
    includeFontPadding: false,
    // Prevent text overflow
    flexShrink: 1,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: getResponsiveSpacing(4),
  },
  price: {
    fontSize: getResponsiveFontSize(18),
    color: AppColors.primaryPurple,
    fontFamily: getFontFamily("Catamaran", "700"),
  },
  period: {
    fontSize: getResponsiveFontSize(11),
    color: Colors.light.icon,
    fontFamily: getFontFamily("Catamaran", "400"),
    marginLeft: getResponsiveSpacing(4),
  },
  selectedIndicator: {
    position: "absolute",
    top: getResponsiveSpacing(16),
    right: getResponsiveSpacing(16),
  },
  purchaseButton: {
    backgroundColor: AppColors.primaryPurple,
    borderRadius: getResponsiveSize(16),
    height: getResponsiveHeight(
      isAndroid ? (isVeryLargeScreen ? 85 : isLargeScreen ? 80 : 70) : 70
    ),
    width: "90%",
    maxWidth: getResponsiveSize(
      isAndroid ? (isVeryLargeScreen ? 380 : 320) : 320
    ),
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: getResponsiveSpacing(
      isAndroid ? (isVeryLargeScreen ? 20 : isLargeScreen ? 19 : 18) : 16
    ),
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
  purchaseButtonText: {
    color: "#fff",
    fontSize: getResponsiveFontSize(
      DEVICE_SIZES.IPHONE_SE_1 ? 27 : DEVICE_SIZES.IPHONE_SE_2_3 ? 32 : 36
    ),
    fontFamily: getFontFamily("Catamaran", "900"),
    letterSpacing: 1.5,
    textAlign: "center",
  },
  footer: {
    alignItems: "center",
    paddingHorizontal: getResponsiveSpacing(10),
    marginBottom: getResponsiveSpacing(isAndroid ? 100 : 0),
  },
  restoreText: {
    fontSize: getResponsiveFontSize(10),
    color: Colors.light.icon,
    fontFamily: getFontFamily("Catamaran", "400"),
    marginBottom: getResponsiveSpacing(4),
    textAlign: "center",
  },
  disabledText: {
    opacity: 0.6,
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
    opacity: 0.6,
    textAlign: "center",
  },
  dot: {
    fontSize: getResponsiveFontSize(10),
    color: Colors.light.icon,
    opacity: 0.8,
  },

  // Redesigned features section styles
  featuresSectionRedesigned: {
    marginBottom: getResponsiveSpacing(
      isAndroid ? (isVeryLargeScreen ? 10 : isLargeScreen ? -10 : -20) : 20
    ),
    marginTop: getResponsiveSpacing(
      isAndroid ? (isVeryLargeScreen ? 5 : -8) : -8
    ),
    width: "100%",
    alignItems: "center",
    minHeight: getResponsiveHeight(
      isAndroid ? (isVeryLargeScreen ? 120 : 100) : 100
    ),
    justifyContent: "space-evenly",
  },
  featureRowCentered: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    minHeight: getResponsiveHeight(28),
    paddingHorizontal: getResponsiveSpacing(20),
    marginBottom: getResponsiveSpacing(-20),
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
});
