import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { AppColors } from "../constants/Colors";
import { Images } from "../constants/Images";
import { usePostHog } from "posthog-react-native";
import SessionStorage from "../utils/SessionStorage";
import PurchasesService, {
  SubscriptionStatus,
} from "../utils/PurchasesService";
import {
  getFontFamily,
  getCardSpacing,
  getResponsiveSpacing,
  getResponsiveSize,
  getResponsiveFontSize,
  getResponsiveHeight,
  isAndroid,
  isVerySmallScreen,
  isSmallScreen,
  isMediumScreen,
  isLargeScreen,
  isVeryLargeScreen,
  isNarrowScreen,
  isWideScreen,
  scale,
  verticalScale,
  MIN_TOUCH_SIZE,
} from "../utils/ResponsiveUtils";

const { width, height } = Dimensions.get("window");

export default function HomeScreen() {
  const router = useRouter();
  const sessionStorage = SessionStorage.getInstance();

  // Pre-load cached data for instant display
  const cachedData = sessionStorage.getCachedPlayerDataImmediate();
  const [playerCount, setPlayerCount] = useState(cachedData?.playerCount || 0);
  const [playerNames, setPlayerNames] = useState<string[]>(
    cachedData?.playerNames || []
  );
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const posthog = usePostHog();

  // SUBSCRIPTION SYSTEM - Boolean flag for paid user status
  const [isPaidUser, setIsPaidUser] = useState(false);

  // DEVELOPMENT: Clear subscription button
  const [showClearButton, setShowClearButton] = useState(__DEV__);

  useFocusEffect(
    React.useCallback(() => {
      const loadPlayerData = async () => {
        const sessionStorage = SessionStorage.getInstance();

        // Try to get cached data first for instant loading
        const cachedData = sessionStorage.getCachedPlayerData();
        if (cachedData) {
          setPlayerCount(cachedData.playerCount);
          setPlayerNames(cachedData.playerNames);
        }

        try {
          // Always fetch fresh data to ensure accuracy
          const playerData = await sessionStorage.getPlayerData();
          setPlayerCount(playerData.playerCount);
          setPlayerNames(playerData.playerNames);
        } catch (error) {
          console.error("Error loading player data:", error);
          // Keep cached data if fresh fetch fails
          if (!cachedData) {
            setPlayerCount(0);
            setPlayerNames([]);
          }
        }
      };

      const checkSubscription = async () => {
        try {
          const purchasesService = PurchasesService.getInstance();
          const status = await purchasesService.getSubscriptionStatus();
          setIsPaidUser(status.isActive);
        } catch (error) {
          // If there's an error checking subscription, assume not paid
          setIsPaidUser(false);
        }
      };

      loadPlayerData();
      checkSubscription();
      return () => {};
    }, [])
  );

  const navigateToGame = () => {
    router.push("/game");
  };

  const navigateToOnboarding = async () => {
    // Pre-load player data before navigation to ensure instant display
    try {
      const sessionStorage = SessionStorage.getInstance();
      const playerData = await sessionStorage.getPlayerData();

      // Pass player data directly via route params for instant loading
      router.push({
        pathname: "/onboarding",
        params: {
          preloadedPlayers: JSON.stringify(playerData.playerNames),
          playerCount: playerData.playerCount.toString(),
        },
      });
    } catch (error) {
      console.error("Error pre-loading player data:", error);
      // Fallback to regular navigation if pre-loading fails
      router.push("/onboarding");
    }
  };

  // Define which game modes are always free vs premium
  // "Get Started" is always free, all others require subscription
  const freeGameModes = ["Get Started"];

  // Helper function to check if a game mode is locked
  const isGameModeLocked = (gameTitle: string) => {
    return !freeGameModes.includes(gameTitle) && !isPaidUser;
  };

  const gameModes = [
    {
      id: 1,
      title: "Get Started",
      description: `Get the party vibes poppin' with smth light. This is just the appetizer.`,
      icon: Images.getStarted,
    },
    {
      id: 2,
      title: "Bad Blood",
      description: `Get ready for some ultimate beef! Friends before. Enemies after. LOL.`,
      icon: Images.badBlood,
    },
    {
      id: 3,
      title: "Twisted Soulmates",
      description: `Couples? Dating? Hehe, let’s test the limits of your love! Only 2 players.`,
      icon: Images.twistedSoulmates,
    },
    {
      id: 4,
      title: "Out of Pocket",
      description: `Hella freaky and unhinged. Be careful this is very very spicy!`,
      icon: Images.outOfPocket,
    },
    {
      id: 5,
      title: "Mortal Combat",
      description: `You will get split into teams. Last team standing wins! Most played game.`,
      icon: Images.mortalCombat,
    },
  ];

  // Device size detection is now imported from ResponsiveUtils

  // Utility scaling functions are now imported from ResponsiveUtils
  const minTouchSize = MIN_TOUCH_SIZE; // Minimum recommended tap target size

  // Standardized paddings
  const HORIZONTAL_PADDING = width * 0.055; // ~5.5% of width
  const CARD_SPACING = getCardSpacing(4); // Uses centralized responsive card spacing
  const LOGO_PLAYER_GAP = verticalScale(5); // Reduced gap between logo and player count

  // Title image sizing
  const titleImageHeight = verticalScale(150); // Increased further
  const titleImageWidth = titleImageHeight * (300 / 220);

  // Player section height
  const playerSectionHeight = verticalScale(44);

  // Game mode card sizing
  const cardHeight = verticalScale(88); // Keep card height
  const cardIconSize = cardHeight * 0.65; // Increased size
  const cardInternalPadding = isVerySmallScreen
    ? height * 0.012
    : height * 0.015;

  // Font sizes
  const getTitleFontSize = () => (isAndroid ? scale(15) : scale(16));
  const getDescriptionFontSize = () => scale(11.5);
  const getPlayerCountFontSize = () => scale(18);
  const getPlayerLabelFontSize = () => scale(13);

  // Adaptive padding and margins
  const horizontalPadding = isNarrowScreen ? width * 0.07 : width * 0.08; // Increased
  const cardHorizontalMargin = isNarrowScreen ? width * 0.05 : width * 0.06; // Increased

  // Responsive game modes section padding
  const GAME_MODES_HORIZONTAL_PADDING = isNarrowScreen
    ? width * 0.015
    : width * 0.03;

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.contentContainer,
          { height: height, paddingHorizontal: horizontalPadding },
        ]}
      >
        {/* Added paddingHorizontal */}
        {/* Title Image */}
        <View style={{ alignItems: "center", paddingTop: verticalScale(60) }}>
          {/* Increased paddingTop */}
          <Image
            source={Images.logoText}
            style={{
              width: titleImageWidth,
              height: titleImageHeight,
            }}
            contentFit="contain"
            priority="high"
            cachePolicy="memory-disk"
          />
        </View>
        {/* Clean vertical gap */}
        <View style={{ height: LOGO_PLAYER_GAP }} />
        {/* Player count section with enhanced glassmorphism */}
        <View style={{ alignItems: "center", height: playerSectionHeight }}>
          <TouchableOpacity
            style={{ minHeight: minTouchSize, minWidth: minTouchSize }}
            onPress={navigateToOnboarding}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.glassmorphismContainer,
                {
                  paddingHorizontal: HORIZONTAL_PADDING,
                  paddingVertical: verticalScale(7),
                  minHeight: minTouchSize,
                  shadowOpacity: 0.12,
                  shadowRadius: 12,
                  borderWidth: 1.5,
                  borderColor: "rgba(255,255,255,0.25)",
                  backgroundColor: "rgba(255,255,255,0.22)",
                  ...(Platform.OS === "ios" ? {} : { elevation: 0 }),
                },
              ]}
            >
              <Text
                style={[
                  styles.playerCountText,
                  { fontSize: getPlayerCountFontSize() },
                ]}
              >
                {playerCount} PLAYERS
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* DEVELOPMENT: Clear subscription button */}
        {/* {showClearButton && (
          <View style={{ alignItems: "center", marginBottom: vScale(10) }}>
            <TouchableOpacity
              style={{
                backgroundColor: "rgba(255, 0, 0, 0.2)",
                paddingHorizontal: 20,
                paddingVertical: 8,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: "rgba(255, 0, 0, 0.5)",
              }}
              onPress={async () => {
                Alert.alert(
                  "Clear Subscription",
                  "This will clear your subscription for testing. Restart the app after clearing.",
                  [
                    { text: "Cancel", style: "cancel" },
                    {
                      text: "Clear",
                      style: "destructive",
                      onPress: async () => {
                        await AsyncStorage.setItem(
                          "CLEAR_SUBSCRIPTION_TEST",
                          "true"
                        );
                        Alert.alert(
                          "Subscription Cleared",
                          "Please restart the app to see changes."
                        );
                      },
                    },
                  ]
                );
              }}
            >
              <Text
                style={{ color: "#ff0000", fontSize: 12, fontWeight: "bold" }}
              >
                🧹 Clear Subscription (Dev)
              </Text>
            </TouchableOpacity>
          </View>
        )} */}

        {/* Game modes section */}
        <View
          style={{
            flex: 1,
            paddingTop: verticalScale(32),
            paddingBottom: verticalScale(18),
            paddingHorizontal: GAME_MODES_HORIZONTAL_PADDING,
          }}
        >
          {gameModes.map((mode, idx) => {
            const isLocked = isGameModeLocked(mode.title);
            return (
              <TouchableOpacity
                key={mode.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#5e18ebff",
                  borderRadius: 14,
                  borderWidth: 0,
                  borderColor: "rgba(255,255,255,0.22)",
                  marginBottom: idx !== gameModes.length - 1 ? CARD_SPACING : 0,
                  height: cardHeight,
                  minHeight: minTouchSize,
                  padding: cardInternalPadding,
                }}
                onPress={async () => {
                  // Add haptic feedback for all game mode selections
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

                  let alertType = "none";
                  let shouldNavigate = true;

                  // Check if user is unsubscribed and trying to access locked modes
                  if (isLocked) {
                    alertType = "unpaid user";
                    shouldNavigate = false;
                    // Alert.alert(
                    //   "Unpaid User",
                    //   "This game mode requires a subscription."
                    // );
                    posthog?.capture("game_mode_selected", {
                      mode: mode.title,
                      subscription_status: isPaidUser ? "paid" : "unpaid",
                      alert_type: alertType,
                      player_count: playerCount,
                      game_mode_locked: true,
                    });
                    router.push("/mainpaywall");
                    return;
                  }

                  // Check player count requirements for specific games
                  if (mode.title === "Twisted Soulmates" && playerCount !== 2) {
                    alertType = "2 player alert";
                    shouldNavigate = false;
                    Alert.alert("Only 2 players allowed");
                    posthog?.capture("game_mode_selected", {
                      mode: mode.title,
                      subscription_status: isPaidUser ? "paid" : "unpaid",
                      alert_type: alertType,
                      player_count: playerCount,
                      game_mode_locked: false,
                    });
                    return;
                  }

                  if (
                    (mode.title === "Bad Blood" ||
                      mode.title === "Mortal Combat") &&
                    playerCount < 2
                  ) {
                    alertType = "2 player alert";
                    shouldNavigate = false;
                    Alert.alert("At least 2 players required");
                    posthog?.capture("game_mode_selected", {
                      mode: mode.title,
                      subscription_status: isPaidUser ? "paid" : "unpaid",
                      alert_type: alertType,
                      player_count: playerCount,
                      game_mode_locked: false,
                    });
                    return;
                  }

                  // Track successful game mode selection
                  posthog?.capture("game_mode_selected", {
                    mode: mode.title,
                    subscription_status: isPaidUser ? "paid" : "unpaid",
                    alert_type: alertType,
                    player_count: playerCount,
                    game_mode_locked: false,
                  });

                  // Navigate to appropriate screen
                  if (mode.title === "Mortal Combat") {
                    router.push("/teamgame");
                  } else {
                    // Store the selected game mode for the game screen
                    await AsyncStorage.setItem("selectedGameMode", mode.title);
                    navigateToGame();
                  }
                }}
                activeOpacity={isLocked ? 1 : 0.7}
                disabled={false}
              >
                <View
                  style={{
                    width: cardIconSize,
                    height: cardIconSize,
                    borderRadius: 8,
                    justifyContent: "center",
                    alignItems: "center",
                    overflow: "hidden",
                    backgroundColor: isLocked ? "#eaeaea" : undefined,
                  }}
                >
                  <Image
                    source={mode.icon}
                    style={{
                      width: cardIconSize,
                      height: cardIconSize,
                      borderRadius: 8,
                      opacity: isLocked ? 0.4 : 1,
                    }}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                  />
                  {isLocked && (
                    <View
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: cardIconSize,
                        height: cardIconSize,
                        backgroundColor: "rgba(128,128,128,0.22)",
                        borderRadius: 8,
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <Ionicons
                        name="lock-closed"
                        size={cardIconSize * 0.45}
                        color="#000"
                      />
                    </View>
                  )}
                </View>
                <View
                  style={{
                    flex: 1,
                    justifyContent: "center",
                    paddingLeft: scale(14),
                  }}
                >
                  <Text
                    style={[
                      styles.gameTitle,
                      {
                        fontSize: getTitleFontSize(),
                        marginBottom: verticalScale(2),
                        color: isLocked ? "#aaa" : AppColors.textPrimary,
                      },
                    ]}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {mode.title}
                  </Text>
                  <Text
                    style={[
                      styles.gameDescription,
                      {
                        fontSize: getDescriptionFontSize(),
                        lineHeight: getDescriptionFontSize() * 1.35,
                        color: isLocked ? "#bbb" : AppColors.textTertiary,
                      },
                    ]}
                    numberOfLines={2}
                    ellipsizeMode="tail"
                  >
                    {mode.description}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#5e18ebff",
  },
  contentContainer: {
    flex: 1,
  },
  titleSection: {
    alignItems: "center",
    justifyContent: "center",
  },
  titleImage: {
    resizeMode: "contain",
  },
  playerSection: {
    alignItems: "center",
    justifyContent: "center",
  },
  gameModesContainer: {
    flex: 1,
    justifyContent: "space-evenly",
  },
  gameModeCard: {
    flexDirection: "row",
    backgroundColor: AppColors.cardBackground,
    borderRadius: 12,
    alignItems: "center",
  },
  iconContainer: {
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  textContainer: {
    flex: 1,
    justifyContent: "center",
  },
  gameTitle: {
    fontFamily: getFontFamily("Catamaran", "700"),
    color: AppColors.textPrimary,
  },
  gameDescription: {
    fontFamily: getFontFamily("Catamaran", "400"),
    color: AppColors.textTertiary,
  },
  playerCountSection: {
    alignItems: "center",
    justifyContent: "center",
  },
  glassmorphismContainer: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    alignItems: "center",
    justifyContent: "center",
    minWidth: width * 0.6,
    maxWidth: width * 0.8,
  },
  playerCountText: {
    fontFamily: getFontFamily("Catamaran", "700"),
    color: AppColors.textPrimary,
    textAlign: "center",
  },
  lockOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    backgroundColor: "rgba(128,128,128,0.35)",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
});
