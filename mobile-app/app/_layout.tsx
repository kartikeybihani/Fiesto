import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { PostHogProvider } from "posthog-react-native";
import { useEffect, useRef, useState } from "react";
import { AppState, AppStateStatus } from "react-native";
import "react-native-reanimated";

import SplashScreen from "../components/SplashScreen";
import { GameCategories } from "../constants/Colors";
import PerformanceManager from "../utils/PerformanceManager";

export default function RootLayout() {
  const appState = useRef(AppState.currentState);
  const [isAppReady, setIsAppReady] = useState(false);
  const [splashDelayComplete, setSplashDelayComplete] = useState(false);

  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
    Catamaran: require("../assets/fonts/Catamaran-Regular.ttf"),
    CatamaranBold: require("../assets/fonts/Catamaran-Bold.ttf"),
    CatamaranExtraBold: require("../assets/fonts/Catamaran-ExtraBold.ttf"),
    CatamaranExtraLight: require("../assets/fonts/Catamaran-ExtraLight.ttf"),
    CatamaranLight: require("../assets/fonts/Catamaran-Light.ttf"),
    CatamaranMedium: require("../assets/fonts/Catamaran-Medium.ttf"),
    CatamaranSemiBold: require("../assets/fonts/Catamaran-SemiBold.ttf"),
    CatamaranThin: require("../assets/fonts/Catamaran-Thin.ttf"),
    CatamaranBlack: require("../assets/fonts/Catamaran-Black.ttf"),
    CatamaranRegular: require("../assets/fonts/Catamaran-Regular.ttf"),
    CarterOne: require("../assets/fonts/CarterOne-Regular.ttf"),
  });

  // Bootstrap effect: handle splash delay and font loading
  useEffect(() => {
    const bootstrap = async () => {
      // Wait for fonts to load
      if (!loaded) return;

      // Add 1 second delay for splash screen
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSplashDelayComplete(true);
    };

    bootstrap();
  }, [loaded]);

  useEffect(() => {
    const handleAppStateChange = async (nextAppState: AppStateStatus) => {
      // Track the last known app state
      await AsyncStorage.setItem("lastAppState", nextAppState);
      appState.current = nextAppState;
    };

    const checkColdStart = async () => {
      const lastAppState = await AsyncStorage.getItem("lastAppState");

      if (!lastAppState || lastAppState !== "foreground") {
        // This is a cold start - app was never in foreground or was terminated
        await AsyncStorage.multiRemove(["playerCount", "playerNames"]);
      }

      // Set current state as foreground for next launch
      await AsyncStorage.setItem("lastAppState", "foreground");
      setIsAppReady(true);
    };

    checkColdStart();

    const sub = AppState.addEventListener("change", handleAppStateChange);
    return () => sub.remove();
  }, []);

  // Initialize performance monitoring
  useEffect(() => {
    const performanceManager = PerformanceManager.getInstance();
    performanceManager.startMemoryMonitoring();

    return () => {
      performanceManager.stopMemoryMonitoring();
      performanceManager.cleanupAllAnimations();
    };
  }, []);

  if (!loaded || !splashDelayComplete || !isAppReady) {
    return <SplashScreen />;
  }

  return (
    <PostHogProvider
      apiKey="phc_ixODX4gq1qmyU8iKBZMAmClPAk7UBVq2BCGRnXNnyjN"
      options={{
        host: "https://us.i.posthog.com",
        enableSessionReplay: false,
      }}
      autocapture
    >
      <>
        <Stack
          screenOptions={{
            headerShown: false,
            gestureEnabled: false,
            // animation: "fade",
            // animationDuration: 200,
            // presentation: "transparentModal",
          }}
        >
          <Stack.Screen
            name="index"
            options={{
              headerShown: false,
              // animation: "fade",
              // animationDuration: 200,
            }}
          />
          <Stack.Screen
            name="paywall"
            options={{
              headerShown: false,
              gestureEnabled: false,
              // animation: "fade",
              // animationDuration: 200,
              // presentation: "transparentModal",
            }}
          />
          <Stack.Screen
            name="mainpaywall"
            options={{ headerShown: false, gestureEnabled: false }}
          />
          <Stack.Screen
            name="onboarding"
            options={{
              headerShown: false,
              gestureEnabled: false,
              animation: "none",
            }}
          />
          <Stack.Screen
            name="home"
            options={{ headerShown: false, gestureEnabled: false }}
          />
          <Stack.Screen
            name="game"
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />
          <Stack.Screen
            name="gameover"
            options={{
              headerShown: false,
              gestureEnabled: false,
              contentStyle: { backgroundColor: GameCategories.WILDCARD },
            }}
          />
          <Stack.Screen
            name="teamgame"
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style="auto" hidden={true} />
      </>
    </PostHogProvider>
  );
}
