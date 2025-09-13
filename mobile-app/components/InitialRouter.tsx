import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";
import PurchasesService from "../utils/PurchasesService";
import SplashScreen from "./SplashScreen";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function InitialRouter() {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkSubscriptionAndRoute = async () => {
      try {
        const purchasesService = PurchasesService.getInstance();

        // Get comprehensive app startup info
        const startupInfo = await getAppStartupInfo();
        console.log(
          "🚀 APP STARTUP INFO:",
          JSON.stringify(startupInfo, null, 2)
        );

        // DEVELOPMENT: Clear subscription for testing
        if (__DEV__) {
          const clearSubscription = await AsyncStorage.getItem(
            "CLEAR_SUBSCRIPTION_TEST"
          );
          if (clearSubscription === "true") {
            console.log("🧹 CLEARING SUBSCRIPTION FOR TESTING");
            await AsyncStorage.removeItem("subscriptionStatus");
            await AsyncStorage.removeItem("CLEAR_SUBSCRIPTION_TEST");
            console.log("✅ SUBSCRIPTION CLEARED - RESTART APP");
          }
        }

        const status = await purchasesService.getSubscriptionStatus();

        if (status.isActive) {
          // User has active subscription, go to onboarding
          router.replace("/onboarding");
        } else {
          // User doesn't have subscription, go to paywall
          router.replace("./paywall");
        }
      } catch (error) {
        console.error(
          "Error checking subscription during initial routing:",
          error
        );
        // If there's an error, default to paywall
        router.replace("./paywall");
      } finally {
        setIsChecking(false);
      }
    };

    const getAppStartupInfo = async () => {
      try {
        const purchasesService = PurchasesService.getInstance();

        // Check RevenueCat connection status - more robust check
        let isRevenueCatConnected = false;
        let isRevenueCatInitialized = false;

        try {
          isRevenueCatConnected =
            purchasesService.getDevOverrideStatus() === false;
          isRevenueCatInitialized =
            purchasesService.getDevOverrideStatus() === false;
        } catch (error) {
          console.warn("Failed to check RevenueCat status:", error);
        }

        // Get subscription status
        let subscriptionStatus;
        try {
          subscriptionStatus = await purchasesService.getSubscriptionStatus();
        } catch (error) {
          console.warn("Failed to get subscription status:", error);
          subscriptionStatus = { isActive: false };
        }

        // Safely handle expirationDate
        const expirationDate =
          subscriptionStatus.expirationDate instanceof Date
            ? subscriptionStatus.expirationDate.toISOString()
            : null;

        // Get user info from AsyncStorage
        let playerNames = null;
        let playerCount = null;

        try {
          playerNames = await AsyncStorage.getItem("playerNames");
          playerCount = await AsyncStorage.getItem("playerCount");
        } catch (error) {
          console.warn("Failed to get user data from AsyncStorage:", error);
        }

        // Safely parse player names
        let parsedPlayerNames = [];
        try {
          if (playerNames) {
            parsedPlayerNames = JSON.parse(playerNames);
          }
        } catch (error) {
          console.warn("Failed to parse player names:", error);
        }

        // Safely parse player count
        let parsedPlayerCount = 0;
        try {
          if (playerCount) {
            parsedPlayerCount = parseInt(playerCount);
            if (isNaN(parsedPlayerCount)) parsedPlayerCount = 0;
          }
        } catch (error) {
          console.warn("Failed to parse player count:", error);
        }

        // Get RevenueCat customer info if available
        let customerInfo = null;
        try {
          if (isRevenueCatConnected) {
            const { Purchases } = require("react-native-purchases");
            customerInfo = await Purchases.getCustomerInfo();
          }
        } catch (error) {
          console.warn("Failed to get RevenueCat customer info:", error);
        }

        return {
          timestamp: new Date().toISOString(),
          revenueCat: {
            connected: isRevenueCatConnected,
            initialized: isRevenueCatInitialized,
            customerId: customerInfo?.originalAppUserId || null,
            customerInfo: customerInfo
              ? {
                  originalAppUserId: customerInfo.originalAppUserId,
                  firstSeen: customerInfo.firstSeen,
                  originalApplicationVersion:
                    customerInfo.originalApplicationVersion,
                  requestDate: customerInfo.requestDate,
                }
              : null,
          },
          subscription: {
            isActive: subscriptionStatus.isActive,
            productId: subscriptionStatus.productId || null,
            expirationDate: expirationDate,
            originalTransactionId:
              subscriptionStatus.originalTransactionId || null,
          },
          user: {
            playerNames: parsedPlayerNames,
            playerCount: parsedPlayerCount,
            hasPlayerData: !!(playerNames || playerCount),
          },
          app: {
            environment: __DEV__ ? "development" : "production",
            version: "1.0.0",
            buildNumber: "1",
          },
        };
      } catch (error) {
        return {
          timestamp: new Date().toISOString(),
          error: error instanceof Error ? error.message : String(error),
          revenueCat: { connected: false, initialized: false },
          subscription: { isActive: false },
          user: { playerNames: [], playerCount: 0, hasPlayerData: false },
          app: {
            environment: __DEV__ ? "development" : "production",
            version: "1.0.0",
            buildNumber: "1",
          },
        };
      }
    };

    checkSubscriptionAndRoute();
  }, [router]);

  // Show splash screen while checking subscription
  if (isChecking) {
    return <SplashScreen />;
  }

  // This shouldn't be reached, but just in case
  return <View style={{ flex: 1, backgroundColor: "#5e17eb10" }} />;
}
