import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState, useMemo } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Dimensions,
  useColorScheme,
  Keyboard,
  Animated,
} from "react-native";
import SessionStorage from "../utils/SessionStorage";
import { Image } from "expo-image";
import { Images } from "../constants/Images";
import ResponsiveUtils from "../utils/ResponsiveUtils";

const { width, height } = Dimensions.get("window");

const getResponsiveDimensions = () => {
  const baseWidth = 375;
  const baseHeight = 812;
  const scale = Math.min(width / baseWidth, height / baseHeight);

  return {
    logoHeight: Math.min(height * 0.31, (height / baseHeight) * 240),
    logoWidth:
      Math.min(height * 0.31, (height / baseHeight) * 240) * (300 / 220),
    playerBoxHeight: Math.max(28, 32 * scale),
    fontSize: {
      playerName: Math.max(12, 14 * scale),
      input: Math.max(14, 16 * scale),
      warning: Math.max(12, 13 * scale),
    },
    spacing: {
      small: Math.max(4, 6 * scale),
      medium: Math.max(8, 10 * scale),
    },
    inputHeight: Math.max(44, 50 * scale),
    borderRadius: {
      input: 10,
      chip: 10,
    },
  };
};

export default function OnboardingScreen() {
  const router = useRouter();
  const inputRef = useRef<TextInput>(null);
  const params = useLocalSearchParams();
  const dimensions = useMemo(() => getResponsiveDimensions(), []);
  const colorScheme = useColorScheme();

  const sessionStorage = SessionStorage.getInstance();
  const cachedData = sessionStorage.getCachedPlayerDataImmediate();

  const [players, setPlayers] = useState<string[]>(
    cachedData?.playerNames || []
  );
  const [currentPlayer, setCurrentPlayer] = useState("");

  // Animation values
  const slideAnim = useRef(new Animated.Value(100)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  /* --------- load players from storage / params ---------- */
  useEffect(() => {
    if (params.preloadedPlayers) {
      try {
        setPlayers(JSON.parse(params.preloadedPlayers as string));
      } catch {}
    } else {
      (async () => {
        const data = await sessionStorage.getPlayerData();
        if (data.playerNames.length) setPlayers(data.playerNames);
      })();
    }
  }, [params.preloadedPlayers]);

  /* -------------- keyboard autofocus helpers ------------- */
  useEffect(() => {
    // Only focus on initial load, not on return
    const t = setTimeout(() => inputRef.current?.focus(), 100);
    return () => clearTimeout(t);
  }, []);

  // Animation effect
  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  /* ---------------- player add / remove logic ------------- */
  const addPlayer = async () => {
    const name = currentPlayer.trim();
    if (!name || players.includes(name) || players.length >= 10) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const upd = [...players, name];
    setPlayers(upd);
    setCurrentPlayer("");
    await sessionStorage.savePlayerData(upd);
    // Don't refocus to prevent movement
  };

  const removePlayer = (name: string) => {
    const upd = players.filter((p) => p !== name);
    setPlayers(upd);
    sessionStorage.savePlayerData(upd);
    // Don't refocus to prevent movement
  };

  const handleStart = async () => {
    const nameOk =
      currentPlayer.trim() &&
      !players.includes(currentPlayer.trim()) &&
      players.length < 10;
    const hasPlayers = players.length > 0;
    if (!nameOk && !hasPlayers) return;

    // Save player data first
    let upd = [...players];
    if (nameOk) {
      upd = [...players, currentPlayer.trim()];
    }
    await sessionStorage.savePlayerData(upd);

    // Then navigate and dismiss keyboard
    router.push("/home");

    // Dismiss keyboard after navigation
    Keyboard.dismiss();
  };

  const isStartButtonEnabled = useMemo(() => {
    const nameOk =
      currentPlayer.trim() &&
      !players.includes(currentPlayer.trim()) &&
      players.length < 10;
    return nameOk || players.length > 0;
  }, [currentPlayer, players]);

  const playerSlots = useMemo(
    () =>
      players.map((n, i) => {
        const long = n.length > 12;
        const show = long ? `${n.slice(0, 10)}...` : n;
        const h = dimensions.playerBoxHeight;
        const f = long
          ? dimensions.fontSize.playerName * 0.85
          : dimensions.fontSize.playerName;
        return (
          <TouchableOpacity
            key={i}
            style={[
              styles.chip,
              {
                height: h,
                borderRadius: dimensions.borderRadius.chip,
                marginRight: dimensions.spacing.small,
                marginBottom: dimensions.spacing.small,
              },
            ]}
            onPress={() => removePlayer(n)}
            activeOpacity={0.8}
          >
            <Text style={[styles.chipText, { fontSize: f }]} numberOfLines={1}>
              {show}
            </Text>
            <Ionicons name="close" size={long ? 10 : 12} color="#000" />
          </TouchableOpacity>
        );
      }),
    [players]
  );

  /* ------------------------------ render ------------------------------ */
  return (
    <KeyboardAvoidingView
      style={[
        styles.container,
        { backgroundColor: colorScheme === "dark" ? "#5A1FD9" : "#5A1FD9" },
      ]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      enabled={true}
    >
      <View style={styles.contentContainer}>
        {/* logo / top */}
        <View style={styles.topSection}>
          <View style={styles.logoSection}>
            <Image
              source={Images.logo}
              style={{
                width: dimensions.logoWidth,
                height: dimensions.logoHeight,
              }}
              contentFit="contain"
            />
          </View>
        </View>
        {/* Spacer with fixed height to prevent movement */}
        <View style={{ flex: 1, minHeight: 200 }} />
        {/* Footer container pinned to bottom */}
        <Animated.View
          style={[
            styles.footerContainer,
            {
              transform: [{ translateY: slideAnim }],
              opacity: fadeAnim,
            },
          ]}
        >
          <View style={styles.playersWrapper}>
            {players.length >= 10 && (
              <Text style={styles.maxWarning}>Maximum 10 players allowed</Text>
            )}
            <View style={styles.playersContainer}>{playerSlots}</View>
          </View>

          <View style={styles.inputSection}>
            <View style={styles.inputContainer}>
              <TextInput
                ref={inputRef}
                style={[
                  styles.input,
                  {
                    height: dimensions.inputHeight,
                    fontSize: dimensions.fontSize.input,
                  },
                ]}
                placeholder="Add a player"
                placeholderTextColor="#999"
                value={currentPlayer}
                onChangeText={setCurrentPlayer}
                returnKeyType="done"
                onSubmitEditing={addPlayer}
                blurOnSubmit={false}
                autoCapitalize="words"
                autoCorrect={false}
                maxLength={20}
                keyboardType="default"
                textContentType="none"
                autoComplete="off"
                spellCheck={false}
                enablesReturnKeyAutomatically={true}
                clearButtonMode="never"
                // keyboardAppearance={colorScheme === "dark" ? "dark" : "light"}
              />
              {currentPlayer.trim() && (
                <TouchableOpacity
                  onPress={addPlayer}
                  style={styles.addBtn}
                  activeOpacity={0.8}
                >
                  <Ionicons name="add" size={20} color="#0a8a5f" />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={() => {
                  if (isStartButtonEnabled) {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    handleStart();
                  }
                }}
                style={styles.startBtn}
                activeOpacity={isStartButtonEnabled ? 0.8 : 1}
              >
                <Ionicons
                  name="arrow-forward"
                  size={20}
                  color={isStartButtonEnabled ? "#5A1FD9" : "#999"}
                />
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </View>
    </KeyboardAvoidingView>
  );
}

/* -------------------------- styles (unchanged) ------------------------- */
const styles = StyleSheet.create({
  container: { flex: 1 },
  contentContainer: {
    flex: 1,
    backgroundColor: "#5e18ebff",
    paddingHorizontal: 20,
  },
  footerContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#5e18ebff",
    zIndex: 20,
    minHeight: 120, // Ensure minimum height to prevent movement
  },
  topSection: {
    flex: 0,
    alignItems: "center",
    marginTop: ResponsiveUtils.getResponsiveSpacing(20),
  },
  logoSection: {
    alignItems: "center",
    marginBottom: ResponsiveUtils.getResponsiveSpacing(10),
  },
  maxWarning: {
    color: "#FFD700",
    textAlign: "center",
    fontWeight: "600",
    backgroundColor: "rgba(0,0,0,0.2)",
    borderRadius: 20,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginBottom: 15,
  },
  playersWrapper: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "flex-start",
    paddingBottom: 5,
    paddingHorizontal: 15,
  },
  playersContainer: { flexDirection: "row", flexWrap: "wrap" },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  chipText: { color: "#333", marginRight: 4, fontWeight: "600" },
  inputSection: {
    backgroundColor: "#5e18ebff",
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  input: {
    flex: 1,
    color: "#333",
    paddingVertical: 8,
  },
  addBtn: {
    padding: ResponsiveUtils.getResponsiveSpacing(8),
    borderRadius: 8,
    backgroundColor: "rgba(10, 138, 95, 0.1)",
    marginLeft: ResponsiveUtils.getResponsiveSpacing(8),
  },
  startBtn: {
    padding: ResponsiveUtils.getResponsiveSpacing(8),
    borderRadius: 8,
    backgroundColor: "rgba(90, 31, 217, 0.1)",
    marginLeft: ResponsiveUtils.getResponsiveSpacing(8),
  },
});
