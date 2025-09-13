import { useRouter } from "expo-router";
import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from "react";
import {
  Alert,
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppColors } from "../constants/Colors";
import QuestionManager, { ProcessedQuestion } from "../utils/QuestionManager";
import PerformanceManager from "../utils/PerformanceManager";
import {
  getFontFamily,
  getResponsiveSpacing,
  getResponsiveSize,
  getResponsiveFontSize,
  isAndroid,
  DEVICE_SIZES,
} from "../utils/ResponsiveUtils";

const { width, height } = Dimensions.get("window");

// All responsive utilities are now imported from ResponsiveUtils

// Game colors
const GAME_COLORS = ["#3d00baff", "#4a86e8ff", "#8605dcff", "#e900cbff"];

// Optimized color manager with proper cycling
class ColorManager {
  private availableColors: string[] = [];
  private usedColors: string[] = [];
  private cycleCount: number = 0;
  private previousCycles: string[][] = [];

  constructor() {
    this.resetColors();
  }

  resetColors() {
    this.availableColors = [...GAME_COLORS];
    this.shuffleArray(this.availableColors);
    this.usedColors = [];
    this.cycleCount = 0;
    this.previousCycles = [];
  }

  private shuffleArray(array: string[]) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  getNextColor(): string {
    // If all colors have been used in this cycle, start a new cycle
    if (this.availableColors.length === 0) {
      this.cycleCount++;

      // Store the completed cycle
      if (this.usedColors.length === 4) {
        this.previousCycles.push([...this.usedColors]);
        console.log(
          `🎨 Color cycle ${this.cycleCount} completed: [${this.usedColors.join(
            ", "
          )}]. Starting new cycle.`
        );
      }

      // For new cycles, we can either:
      // 1. Use a completely new random order
      // 2. Repeat one of the previous cycles
      const shouldRepeatPrevious =
        this.previousCycles.length > 0 && Math.random() < 0.3; // 30% chance to repeat

      if (shouldRepeatPrevious) {
        // Pick a random previous cycle to repeat
        const randomIndex = Math.floor(
          Math.random() * this.previousCycles.length
        );
        this.availableColors = [...this.previousCycles[randomIndex]];
        console.log(
          `🎨 Repeating previous cycle ${
            randomIndex + 1
          }: [${this.availableColors.join(", ")}]`
        );
      } else {
        // Create a new random order
        this.availableColors = [...GAME_COLORS];
        this.shuffleArray(this.availableColors);
        console.log(
          `🎨 New random cycle ${
            this.cycleCount + 1
          }: [${this.availableColors.join(", ")}]`
        );
      }

      this.usedColors = [];
    }

    // Take the first available color
    const selectedColor = this.availableColors.shift()!;
    this.usedColors.push(selectedColor);

    // Log when we're about to complete a cycle
    if (this.availableColors.length === 0) {
      console.log(
        `🎨 Last color in cycle selected: ${selectedColor}. Cycle ${
          this.cycleCount + 1
        } will start next.`
      );
    } else {
      console.log(
        `🎨 Selected color: ${selectedColor}. Remaining in cycle: ${this.availableColors.length}`
      );
    }

    return selectedColor;
  }

  // Method to get current cycle info for debugging
  getCycleInfo() {
    return {
      cycleCount: this.cycleCount,
      availableInCycle: this.availableColors.length,
      usedInCycle: this.usedColors.length,
      totalColors: GAME_COLORS.length,
      previousCyclesCount: this.previousCycles.length,
    };
  }

  // Method to check if we're at the end of a cycle
  isEndOfCycle(): boolean {
    return this.availableColors.length === 0;
  }
}

// Memoized category text display logic
const shouldShowCategoryText = (
  question: ProcessedQuestion | undefined
): { show: boolean; text: string } => {
  if (!question) return { show: false, text: "" };

  switch (question.mode) {
    case "fiesto":
      return { show: true, text: "FIESTO" };
    case "dafuq":
      return { show: true, text: "DAFUQ" };
    default:
      return { show: false, text: "" };
  }
};

export default function GameScreen() {
  const router = useRouter();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [gameQuestions, setGameQuestions] = useState<ProcessedQuestion[]>([]);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [totalQuestions, setTotalQuestions] = useState(30);
  const [currentColor, setCurrentColor] = useState(GAME_COLORS[0]);

  // Enhanced animation refs for title
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const titleScaleAnim = useRef(new Animated.Value(1)).current;
  const titleRotateAnim = useRef(new Animated.Value(0)).current;

  // Performance manager
  const performanceManager = useRef(PerformanceManager.getInstance()).current;
  const screenId = "game";

  // Color manager instance
  const colorManager = useRef(new ColorManager()).current;

  // Reset color manager when game starts
  useEffect(() => {
    colorManager.resetColors();
    console.log("🎨 Color manager reset for new game");
  }, []);

  // Memoized helper function
  const calculateTotalQuestions = useCallback((playerCount: number): number => {
    return 30;
  }, []);

  // Optimized cleanup animations
  const cleanupAnimations = useCallback(() => {
    performanceManager.cleanupScreenAnimations(screenId);
  }, [performanceManager, screenId]);

  // Enhanced title animation function - Big pop effect
  const animateTitle = useCallback(() => {
    // Reset all animations to initial state
    titleScaleAnim.setValue(1);
    titleRotateAnim.setValue(0);

    // Create a dramatic pop animation sequence
    const animationSequence = Animated.parallel([
      // Dramatic scale effect for big pop
      Animated.sequence([
        Animated.timing(titleScaleAnim, {
          toValue: 1.25,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(titleScaleAnim, {
          toValue: 0.95,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(titleScaleAnim, {
          toValue: 1.15,
          duration: 80,
          useNativeDriver: true,
        }),
        Animated.timing(titleScaleAnim, {
          toValue: 1.05,
          duration: 60,
          useNativeDriver: true,
        }),
        Animated.timing(titleScaleAnim, {
          toValue: 1,
          duration: 50,
          useNativeDriver: true,
        }),
      ]),
    ]);

    animationSequence.start();
  }, [titleScaleAnim, titleRotateAnim]);

  // Initialize game with QuestionManager
  useEffect(() => {
    const initializeGame = async () => {
      try {
        const playerNamesJson = await AsyncStorage.getItem("playerNames");
        const playerNames = playerNamesJson ? JSON.parse(playerNamesJson) : [];
        const selectedGameMode =
          (await AsyncStorage.getItem("selectedGameMode")) || "Get Started";

        const questionCount = calculateTotalQuestions(playerNames.length);
        setTotalQuestions(questionCount);

        const questionManager = QuestionManager.getInstance();
        await questionManager.initialize(playerNames, selectedGameMode);

        // Log question statistics for the current game mode
        const stats = questionManager.getStats();
        const availabilityInfo = questionManager.getQuestionAvailabilityInfo();

        console.log(`🎮 Game Mode: ${selectedGameMode}`);
        console.log(`📊 Question Statistics:`);
        console.log(`   - Total questions in set: ${stats.total}`);
        console.log(`   - Questions shown so far: ${stats.shown}`);
        console.log(`   - Questions available: ${stats.available}`);
        console.log(`   - Questions filtered out: ${stats.filtered}`);
        console.log(
          `   - Eligible for ${playerNames.length} players: ${availabilityInfo.eligibleForPlayerCount}`
        );
        console.log(
          `   - Reset needed: ${availabilityInfo.resetNeeded ? "Yes" : "No"}`
        );
        console.log(`📈 Mode Breakdown:`);
        console.log(
          `   - Regular: ${availabilityInfo.modeBreakdown.regular.available}/${availabilityInfo.modeBreakdown.regular.total} available`
        );
        console.log(
          `   - Fiesto: ${availabilityInfo.modeBreakdown.fiesto.available}/${availabilityInfo.modeBreakdown.fiesto.total} available`
        );
        console.log(
          `   - Dafuq: ${availabilityInfo.modeBreakdown.dafuq.available}/${availabilityInfo.modeBreakdown.dafuq.total} available`
        );

        // Check if we can generate enough questions for this game
        const availabilityCheck =
          await questionManager.canGenerateGameQuestions(questionCount);

        if (!availabilityCheck.canGenerate) {
          console.warn(
            `⚠️  Game initialization: Only ${availabilityCheck.available} questions available, need ${availabilityCheck.required}. This will be handled by ensureEnoughQuestions.`
          );
        }

        const questions = await questionManager.generateGameQuestions(
          questionCount
        );

        if (questions.length < questionCount) {
          console.error(
            `❌ Game initialization: Only generated ${questions.length} questions out of ${questionCount} required.`
          );
        }

        setGameQuestions(questions);
        setIsLoading(false);
      } catch (error) {
        console.error("Error initializing game:", error);
        setIsLoading(false);
      }
    };

    initializeGame();

    return () => {
      cleanupAnimations();
    };
  }, [cleanupAnimations, calculateTotalQuestions]);

  // Additional cleanup effect for component unmount
  useEffect(() => {
    return () => {
      // Ensure all animations are stopped when component unmounts
      if (shakeAnim) shakeAnim.stopAnimation();
      if (fadeAnim) fadeAnim.stopAnimation();
      if (titleScaleAnim) titleScaleAnim.stopAnimation();
      if (titleRotateAnim) titleRotateAnim.stopAnimation();
      cleanupAnimations();
    };
  }, [cleanupAnimations]);

  const navigateToPaywall = useCallback(() => {
    Alert.alert("Are you sure you want to exit the game?", "", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Exit",
        onPress: () => {
          // Reset color manager when game is quit
          colorManager.resetColors();
          console.log("🎨 Color manager reset - game quit by user");
          router.push("/home");
        },
      },
    ]);
  }, [router, colorManager]);

  // Optimized screen tap handler with enhanced animations
  const handleScreenTap = useCallback(() => {
    if (isNavigating) return;

    if (currentQuestionIndex >= totalQuestions - 1) {
      // Log final game statistics before navigating
      const questionManager = QuestionManager.getInstance();
      const stats = questionManager.getStats();
      const availabilityInfo = questionManager.getQuestionAvailabilityInfo();

      console.log(`\n🎯 GAME COMPLETED!`);
      console.log(`📈 Final Statistics:`);
      console.log(`   - Questions played: ${currentQuestionIndex + 1}`);
      console.log(`   - Total questions in set: ${stats.total}`);
      console.log(`   - Questions shown so far: ${stats.shown}`);
      console.log(`   - Questions remaining: ${stats.available}`);
      console.log(`   - Questions filtered out: ${stats.filtered}`);
      console.log(
        `   - Reset needed: ${availabilityInfo.resetNeeded ? "Yes" : "No"}`
      );
      console.log(
        `   - Questions exhausted: ${
          stats.total - stats.available - stats.shown
        }`
      );
      console.log(`📊 Final Mode Distribution:`);
      console.log(`   - Regular: ${stats.modeDistribution.regular}/20 target`);
      console.log(`   - Fiesto: ${stats.modeDistribution.fiesto}/5 target`);
      console.log(`   - Dafuq: ${stats.modeDistribution.dafuq}/5 target`);

      const finalColorInfo = colorManager.getCycleInfo();
      console.log(`🎨 Final Color Statistics:`);
      console.log(`   - Total cycles completed: ${finalColorInfo.cycleCount}`);
      console.log(
        `   - Colors used in current cycle: ${finalColorInfo.usedInCycle}/${finalColorInfo.totalColors}`
      );
      console.log(
        `   - Colors remaining in current cycle: ${finalColorInfo.availableInCycle}`
      );
      console.log(`\n`);

      // Reset color manager when game completes
      colorManager.resetColors();
      console.log("🎨 Color manager reset - game completed");

      setIsNavigating(true);
      router.push("/gameover");
      return;
    }

    // Haptic feedback
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Cleanup previous animations
    cleanupAnimations();

    // Enhanced title animation
    animateTitle();

    // Enhanced fast shake animation with multiple rapid movements
    Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: -12,
        duration: 30,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 12,
        duration: 30,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -10,
        duration: 25,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 10,
        duration: 25,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -6,
        duration: 20,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 6,
        duration: 20,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -3,
        duration: 15,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 20,
        useNativeDriver: true,
      }),
    ]).start();

    // Quick fade transition
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 0,
      useNativeDriver: true,
    }).start(() => {
      const newIndex = currentQuestionIndex + 1;
      setCurrentQuestionIndex(newIndex);
      setCurrentColor(colorManager.getNextColor());

      // Log progress every 10 questions
      if (newIndex % 10 === 0) {
        const questionManager = QuestionManager.getInstance();
        const stats = questionManager.getStats();
        const colorInfo = colorManager.getCycleInfo();
        console.log(
          `📊 Progress: ${newIndex}/${totalQuestions} questions completed`
        );
        console.log(
          `   - Questions remaining in game: ${totalQuestions - newIndex}`
        );
        console.log(`   - Questions available in pool: ${stats.available}`);
        console.log(
          `   - Mode distribution: R=${stats.modeDistribution.regular}, F=${stats.modeDistribution.fiesto}, D=${stats.modeDistribution.dafuq}`
        );
        console.log(
          `🎨 Color cycle: ${colorInfo.cycleCount}, used: ${colorInfo.usedInCycle}/${colorInfo.totalColors}, remaining: ${colorInfo.availableInCycle}`
        );
      }

      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }).start();
    });
  }, [
    currentQuestionIndex,
    totalQuestions,
    isNavigating,
    router,
    cleanupAnimations,
    colorManager,
    animateTitle,
    shakeAnim,
    fadeAnim,
  ]);

  // Memoized current question and category info
  const currentQuestion = useMemo(
    () => gameQuestions[currentQuestionIndex],
    [gameQuestions, currentQuestionIndex]
  );

  const categoryInfo = useMemo(
    () => shouldShowCategoryText(currentQuestion),
    [currentQuestion]
  );

  // Show loading state
  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: GAME_COLORS[0] }]}>
        <View style={styles.gameContent}>
          <ActivityIndicator size="large" color={AppColors.white} />
        </View>
      </View>
    );
  }

  return (
    <TouchableWithoutFeedback onPress={handleScreenTap}>
      <View style={[styles.container, { backgroundColor: currentColor }]}>
        <TouchableOpacity
          style={styles.crossButton}
          onPress={navigateToPaywall}
        >
          <Text style={styles.crossIcon}>✕</Text>
        </TouchableOpacity>

        <View
          style={[
            styles.gameContent,
            !categoryInfo.show && styles.centeredGameContent,
          ]}
        >
          {categoryInfo.show && (
            <Animated.Text
              style={[
                styles.categoryTitle,
                styles.fiestoText,
                {
                  transform: [
                    { scale: titleScaleAnim },
                    {
                      rotate: titleRotateAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ["0deg", "2deg"],
                      }),
                    },
                  ],
                },
              ]}
            >
              {categoryInfo.text}
            </Animated.Text>
          )}
          <View
            style={[
              styles.questionContainer,
              !categoryInfo.show && styles.centeredQuestionContainer,
            ]}
          >
            <Animated.Text
              style={[
                styles.questionText,
                { transform: [{ translateX: shakeAnim }], opacity: fadeAnim },
              ]}
            >
              {currentQuestion ? currentQuestion.question : "Loading..."}
            </Animated.Text>
          </View>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: getResponsiveSpacing(20),
  },
  crossButton: {
    position: "absolute",
    top: getResponsiveSpacing(30),
    right: 15,
    width: getResponsiveSize(isAndroid ? 44 : 36),
    height: getResponsiveSize(isAndroid ? 44 : 36),
    borderRadius: getResponsiveSize(isAndroid ? 22 : 18),
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  crossIcon: {
    fontSize: getResponsiveSize(isAndroid ? 28 : 22),
    color: AppColors.white,
    fontFamily: getFontFamily("Catamaran", "700"),
  },
  gameContent: {
    alignItems: "center",
    paddingHorizontal: getResponsiveSpacing(20),
    position: "absolute",
    left: 0,
    right: 0,
    top: "50%",
    transform: [{ translateY: -getResponsiveSize(81) }],
  },
  centeredGameContent: {
    alignItems: "center",
    paddingHorizontal: getResponsiveSpacing(20),
    position: "absolute",
    left: 0,
    right: 0,
    top: "50%",
    transform: [{ translateY: -getResponsiveSize(60) }],
  },
  categoryTitle: {
    fontSize: getResponsiveFontSize(42),
    fontFamily: getFontFamily("CarterOne"),
    color: AppColors.white,
    textAlign: "center",
  },
  fiestoText: {
    fontSize: getResponsiveFontSize(42),
    fontFamily: getFontFamily("CarterOne"),
    color: AppColors.white,
    textAlign: "center",
    letterSpacing: 2,
  },
  questionContainer: {
    alignItems: "center",
    justifyContent: "flex-start",
    minHeight: getResponsiveSize(120),
    marginTop: getResponsiveSpacing(10),
  },
  centeredQuestionContainer: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: getResponsiveSize(130),
    marginTop: 0,
  },
  questionText: {
    fontSize: getResponsiveFontSize(23),
    fontFamily: getFontFamily("Catamaran", "400"),
    color: AppColors.white,
    textAlign: "center",
    lineHeight: getResponsiveFontSize(30),
    paddingHorizontal: getResponsiveSpacing(10),
  },
});
