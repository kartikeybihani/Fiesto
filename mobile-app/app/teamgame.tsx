import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState, useCallback } from "react";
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
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppColors, GameCategories } from "../constants/Colors";
import mortalCombatQuestions from "../constants/mortalCombatQuestions";
import PerformanceManager from "../utils/PerformanceManager";
import {
  getFontFamily,
  getResponsiveSpacing,
  getResponsiveSize,
  getResponsiveFontSize,
  verticalScale,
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
          `🎨 Team Game Color cycle ${
            this.cycleCount
          } completed: [${this.usedColors.join(", ")}]. Starting new cycle.`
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
          `🎨 Team Game Repeating previous cycle ${
            randomIndex + 1
          }: [${this.availableColors.join(", ")}]`
        );
      } else {
        // Create a new random order
        this.availableColors = [...GAME_COLORS];
        this.shuffleArray(this.availableColors);
        console.log(
          `🎨 Team Game New random cycle ${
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
        `🎨 Team Game Last color in cycle selected: ${selectedColor}. Cycle ${
          this.cycleCount + 1
        } will start next.`
      );
    } else {
      console.log(
        `🎨 Team Game Selected color: ${selectedColor}. Remaining in cycle: ${this.availableColors.length}`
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

// Simple question manager for team game (no modes, just random questions)
class TeamQuestionManager {
  private availableQuestions: any[] = [];
  private usedQuestions: Set<number> = new Set();

  constructor() {
    this.resetQuestions();
  }

  private resetQuestions() {
    this.availableQuestions = [...mortalCombatQuestions];
    this.shuffleArray(this.availableQuestions);
    this.usedQuestions.clear();
  }

  private shuffleArray(array: any[]) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  getNextQuestion(): any | null {
    // If we've used all questions, reset
    if (this.usedQuestions.size >= this.availableQuestions.length) {
      console.log("🔄 Team game: All questions used, resetting question pool");
      this.resetQuestions();
    }

    // Find next available question
    const availableQuestion = this.availableQuestions.find(
      (q) => !this.usedQuestions.has(q.id)
    );

    if (availableQuestion) {
      this.usedQuestions.add(availableQuestion.id);
      return availableQuestion;
    }

    return null;
  }

  generateGameQuestions(count: number): any[] {
    const questions: any[] = [];

    for (let i = 0; i < count; i++) {
      const question = this.getNextQuestion();
      if (question) {
        questions.push(question);
      } else {
        console.warn(
          `Team game: Could not generate question ${i + 1} of ${count}`
        );
        break;
      }
    }

    return questions;
  }

  getStats(): { total: number; used: number; available: number } {
    return {
      total: this.availableQuestions.length,
      used: this.usedQuestions.size,
      available: this.availableQuestions.length - this.usedQuestions.size,
    };
  }
}

// Helper function to process team questions with [TEAM] substitution
const processTeamQuestions = (
  questions: any[],
  team1Name: string,
  team2Name: string
): any[] => {
  let currentTeamIndex = 0; // 0 for team1, 1 for team2
  let lastUsedTeamIndex = -1; // Track last team used to avoid consecutive usage

  return questions.map((question, index) => {
    if (question.question.includes("[TEAM]")) {
      let processedQuestionText = question.question;

      // For questions with [TEAM], ensure we don't use the same team consecutively
      if (lastUsedTeamIndex !== -1) {
        currentTeamIndex = 1 - lastUsedTeamIndex; // Use the opposite team from last question
      }

      const initialTeamIndex = currentTeamIndex;

      // Handle multiple [TEAM] placeholders by alternating within the same question
      while (processedQuestionText.includes("[TEAM]")) {
        const teamName = currentTeamIndex === 0 ? team1Name : team2Name;
        processedQuestionText = processedQuestionText.replace(
          "[TEAM]",
          teamName
        );

        // Alternate team for next [TEAM] in the same question
        currentTeamIndex = 1 - currentTeamIndex;
      }

      // Remember which team was used for this question (the first team mentioned)
      lastUsedTeamIndex = initialTeamIndex;

      const processedQuestion = {
        ...question,
        question: processedQuestionText,
      };

      return processedQuestion;
    }

    return question;
  });
};

const TEAM_NAMES = [
  "Bangers",
  "Vinegars",
  "Boilers",
  "Transformers",
  "Scorchers",
  "Infernos",
  "Blazers",
  "Sizzlers",
  "Fireballs",
  "Zesties",
  "Chillicas",
  "Peppers",
  "Shockers",
  "Rockets",
  "Spitfires",
  "Wildcards",
  "Hotshots",
  "Pyros",
  "Jalapenos",
  "Thunderbolts",
  "Boinkmasters",
  "Crushers",
  "Torches",
  "Dynamos",
  "Cyclones",
  "Meteors",
  "Volcanos",
  "Whirlwinds",
  "Hurricanes",
  "Mavericks",
  "Rebels",
  "Tempests",
  "Cobras",
  "Vipers",
  "Panthers",
  "Tigers",
  "Phoenixes",
  "Dragons",
  "Legends",
  "Champions",
  "Warriors",
  "Gladiators",
  "Titans",
  "Spartans",
  "Vikings",
  "Destroyers",
  "Annihilators",
  "Dominators",
  "Conquerors",
  "Predators",
  "Hunters",
  "Assassins",
  "Ninjas",
  "Samurais",
  "Knights",
  "Crusaders",
  "Bombers",
  "Blasters",
  "Lasers",
  "Bullets",
  "Missiles",
  "Cannons",
  "Hammers",
  "Sledges",
  "Wreckers",
  "Smashers",
  "Breakers",
  "Crushers",
  "Grinders",
  "Slashers",
  "Rippers",
  "Tearers",
  "Slayers",
];

function splitTeams(players: string[]): { team1: string[]; team2: string[] } {
  const shuffled = [...players].sort(() => Math.random() - 0.5);
  const mid = Math.floor(players.length / 2);
  if (players.length % 2 === 0) {
    return { team1: shuffled.slice(0, mid), team2: shuffled.slice(mid) };
  } else {
    // Odd: randomly assign the extra player
    const extra = shuffled.pop();
    if (Math.random() < 0.5) {
      return {
        team1: [...shuffled.slice(0, mid), extra!],
        team2: shuffled.slice(mid),
      };
    } else {
      return {
        team1: shuffled.slice(0, mid),
        team2: [...shuffled.slice(mid), extra!],
      };
    }
  }
}

export default function TeamGameScreen() {
  const router = useRouter();
  const [showTeams, setShowTeams] = useState(true);
  const [team1, setTeam1] = useState<string[]>([]);
  const [team2, setTeam2] = useState<string[]>([]);
  const [team1Name, setTeam1Name] = useState(
    TEAM_NAMES[Math.floor(Math.random() * TEAM_NAMES.length)]
  );
  const [team2Name, setTeam2Name] = useState(
    TEAM_NAMES[Math.floor(Math.random() * TEAM_NAMES.length)]
  );
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [gameQuestions, setGameQuestions] = useState<any[]>([]);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [totalQuestions, setTotalQuestions] = useState(25);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [currentColor, setCurrentColor] = useState(GAME_COLORS[0]);

  // Animation refs with proper cleanup
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const teamNameScaleAnim = useRef(new Animated.Value(1)).current;
  const titleScaleAnim = useRef(new Animated.Value(1)).current;

  // Performance manager
  const performanceManager = PerformanceManager.getInstance();
  const screenId = "teamgame";

  // Color manager instance
  const colorManager = useRef(new ColorManager()).current;

  // Reset color manager when game starts
  useEffect(() => {
    colorManager.resetColors();
    console.log("🎨 Team Game Color manager reset for new game");
  }, []);

  // Team question manager instance
  const teamQuestionManager = useRef(new TeamQuestionManager()).current;

  // Cleanup animations
  const cleanupAnimations = useCallback(() => {
    performanceManager.cleanupScreenAnimations(screenId);
  }, [performanceManager]);

  useEffect(() => {
    const initializeTeamGame = async () => {
      try {
        // Get player names from AsyncStorage
        const names = await AsyncStorage.getItem("playerNames");

        if (names) {
          const playerNames = JSON.parse(names);
          const { team1, team2 } = splitTeams(playerNames);
          setTeam1(team1);
          setTeam2(team2);

          // Ensure team names are different
          let t1 = TEAM_NAMES[Math.floor(Math.random() * TEAM_NAMES.length)];
          let t2 = TEAM_NAMES[Math.floor(Math.random() * TEAM_NAMES.length)];
          while (t1 === t2) {
            t2 = TEAM_NAMES[Math.floor(Math.random() * TEAM_NAMES.length)];
          }
          setTeam1Name(t1);
          setTeam2Name(t2);

          // Always use 25 questions for team game
          const questionCount = 25;
          setTotalQuestions(questionCount);

          // Generate questions using the team question manager
          const rawQuestions =
            teamQuestionManager.generateGameQuestions(questionCount);

          console.log(`🎮 Team Game Initialization:`);
          console.log(`📊 Question Statistics:`);
          const stats = teamQuestionManager.getStats();
          console.log(`   - Total questions available: ${stats.total}`);
          console.log(`   - Questions generated: ${rawQuestions.length}`);
          console.log(`   - Questions used: ${stats.used}`);
          console.log(`   - Questions remaining: ${stats.available}`);

          if (rawQuestions.length < questionCount) {
            console.warn(
              `Team game initialization: Only generated ${rawQuestions.length} questions out of ${questionCount} required.`
            );
          }

          // Process questions to handle [TEAM] substitution with alternating team logic
          const processedQuestionsWithTeams = processTeamQuestions(
            rawQuestions,
            t1,
            t2
          );

          setGameQuestions(processedQuestionsWithTeams);
        }
        setIsLoading(false);
      } catch (error) {
        console.error("Error initializing team game:", error);
        setIsLoading(false);
      }
    };

    initializeTeamGame();

    // Cleanup on unmount
    return () => {
      cleanupAnimations();
    };
  }, [cleanupAnimations, teamQuestionManager]);

  useEffect(() => {
    if (showTeams || showTeamModal) {
      const teamNameAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(teamNameScaleAnim, {
            toValue: 1.08,
            duration: 700,
            useNativeDriver: true,
          }),
          Animated.timing(teamNameScaleAnim, {
            toValue: 1,
            duration: 700,
            useNativeDriver: true,
          }),
        ])
      );
      teamNameAnimation.start();
      performanceManager.registerAnimation(screenId, teamNameAnimation);
    } else {
      teamNameScaleAnim.setValue(1);
    }
  }, [showTeams, showTeamModal, performanceManager, screenId]);

  // Trigger shake animation when first question is shown
  useEffect(() => {
    if (!showTeams && currentQuestionIndex === 0 && gameQuestions.length > 0) {
      // Small delay to ensure the question is rendered
      const timer = setTimeout(() => {
        const shakeAnimation = Animated.sequence([
          Animated.timing(shakeAnim, {
            toValue: -15,
            duration: 25,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: 15,
            duration: 25,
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
            toValue: -5,
            duration: 25,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: 5,
            duration: 25,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: 0,
            duration: 25,
            useNativeDriver: true,
          }),
        ]);
        shakeAnimation.start();
        performanceManager.registerAnimation(screenId, shakeAnimation);
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [
    showTeams,
    currentQuestionIndex,
    gameQuestions.length,
    performanceManager,
    screenId,
  ]);

  const handleStartGame = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowTeams(false);
  }, []);

  const handleScreenTap = useCallback(() => {
    // Prevent multiple rapid taps
    if (isNavigating) return;

    // Check if we should navigate to game over first
    if (currentQuestionIndex >= totalQuestions - 1) {
      // Log final game statistics before navigating
      const stats = teamQuestionManager.getStats();
      const finalColorInfo = colorManager.getCycleInfo();

      console.log(`\n🎯 TEAM GAME COMPLETED!`);
      console.log(`📈 Final Statistics:`);
      console.log(`   - Questions played: ${currentQuestionIndex + 1}`);
      console.log(`   - Total questions in set: ${stats.total}`);
      console.log(`   - Questions used: ${stats.used}`);
      console.log(`   - Questions remaining: ${stats.available}`);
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
      console.log("🎨 Team Game Color manager reset - game completed");

      setIsNavigating(true);
      router.push("/gameover");
      return;
    }

    // Add medium haptic feedback for screen tap
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Cleanup previous animations
    cleanupAnimations();

    // Title pop animation
    titleScaleAnim.setValue(1);
    const titleAnimation = Animated.sequence([
      Animated.timing(titleScaleAnim, {
        toValue: 1.4,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(titleScaleAnim, {
        toValue: 0.95,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(titleScaleAnim, {
        toValue: 1.1,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(titleScaleAnim, {
        toValue: 1,
        duration: 50,
        useNativeDriver: true,
      }),
    ]);
    titleAnimation.start();
    performanceManager.registerAnimation(screenId, titleAnimation);

    // Shake animation (left-right) - reduced intensity
    const shakeAnimation = Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: -12,
        duration: 20,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 12,
        duration: 20,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -7,
        duration: 20,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 7,
        duration: 20,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -4,
        duration: 20,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 4,
        duration: 20,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 20,
        useNativeDriver: true,
      }),
    ]);
    shakeAnimation.start();
    performanceManager.registerAnimation(screenId, shakeAnimation);

    // Fade out, change question, fade in
    const fadeAnimation = Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 0,
      useNativeDriver: true,
    });
    fadeAnimation.start(() => {
      const newIndex = currentQuestionIndex + 1;
      setCurrentQuestionIndex(newIndex);

      // Update color for next question
      setCurrentColor(colorManager.getNextColor());

      // Log progress every 10 questions
      if (newIndex % 10 === 0) {
        const stats = teamQuestionManager.getStats();
        const colorInfo = colorManager.getCycleInfo();
        console.log(
          `📊 Team Game Progress: ${newIndex}/${totalQuestions} questions completed`
        );
        console.log(
          `   - Questions remaining in game: ${totalQuestions - newIndex}`
        );
        console.log(`   - Questions available in pool: ${stats.available}`);
        console.log(
          `🎨 Team Game Color cycle: ${colorInfo.cycleCount}, used: ${colorInfo.usedInCycle}/${colorInfo.totalColors}, remaining: ${colorInfo.availableInCycle}`
        );
      }

      // Fade back in
      const fadeInAnimation = Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 50,
        useNativeDriver: true,
      });
      fadeInAnimation.start();
      performanceManager.registerAnimation(screenId, fadeInAnimation);
    });
    performanceManager.registerAnimation(screenId, fadeAnimation);
  }, [
    currentQuestionIndex,
    totalQuestions,
    isNavigating,
    router,
    cleanupAnimations,
    performanceManager,
    colorManager,
    screenId,
  ]);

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
          console.log("🎨 Team Game Color manager reset - game quit by user");
          router.push("/home");
        },
      },
    ]);
  }, [router]);

  const handleShowTeamInfo = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowTeamModal(true);
  }, []);

  const handleCloseTeamModal = useCallback(() => {
    setShowTeamModal(false);
  }, []);

  if (showTeams) {
    // Calculate adaptive margin for VS text
    const maxPlayers = Math.max(team1.length, team2.length);
    const maxMargin = verticalScale(100);
    const minMargin = verticalScale(20);
    const marginStep = verticalScale(12); // reduce this per player
    const adaptiveMargin = Math.max(
      minMargin,
      maxMargin - maxPlayers * marginStep
    );

    return (
      <TouchableWithoutFeedback onPress={handleStartGame}>
        <View style={[styles.container, { backgroundColor: "#5e18ebff" }]}>
          {/* Cross icon in top right */}
          <TouchableOpacity
            style={styles.crossButton}
            onPress={navigateToPaywall}
          >
            <Text style={styles.crossIcon}>✕</Text>
          </TouchableOpacity>
          <View style={styles.teamsVerticalContainer}>
            <View style={styles.teamBoxVertical}>
              <Animated.Text
                style={[
                  styles.teamName,
                  { transform: [{ scale: teamNameScaleAnim }] },
                ]}
              >
                {team1Name}
              </Animated.Text>
              {team1.map((name, idx) => (
                <Text key={idx} style={styles.playerName}>
                  {name}
                </Text>
              ))}
            </View>
            <Text
              style={[
                styles.vsTextVertical,
                { marginVertical: adaptiveMargin },
              ]}
            >
              VS
            </Text>
            <View style={styles.teamBoxVerticalBottom}>
              <Animated.Text
                style={[
                  styles.teamName,
                  { transform: [{ scale: teamNameScaleAnim }] },
                ]}
              >
                {team2Name}
              </Animated.Text>
              {team2.map((name, idx) => (
                <Text key={idx} style={styles.playerName}>
                  {name}
                </Text>
              ))}
            </View>
          </View>
          <Text style={styles.tapToStart}>Tap anywhere to start</Text>
        </View>
      </TouchableWithoutFeedback>
    );
  }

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

  const currentQuestion = gameQuestions[currentQuestionIndex];

  // Debug logging for team questions
  if (currentQuestion) {
    console.log(
      `🎯 Team Question ${currentQuestionIndex + 1}: "${
        currentQuestion.question
      }"`
    );
  }

  return (
    <TouchableWithoutFeedback onPress={handleScreenTap}>
      <View style={[styles.container, { backgroundColor: currentColor }]}>
        {/* Cross icon in top right */}
        <TouchableOpacity
          style={styles.crossButton}
          onPress={navigateToPaywall}
        >
          <Text style={styles.crossIcon}>✕</Text>
        </TouchableOpacity>

        {/* Info icon in top left */}
        <TouchableOpacity
          style={styles.infoButton}
          onPress={handleShowTeamInfo}
        >
          <Ionicons
            name="information-circle-outline"
            size={getResponsiveSize(27)}
            color={AppColors.white}
          />
        </TouchableOpacity>

        {/* Game content in center */}
        <View style={styles.centeredGameContent}>
          <View style={styles.centeredQuestionContainer}>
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

        {/* Full-Screen Team Info Modal */}
        <Modal
          animationType="fade"
          transparent={false}
          visible={showTeamModal}
          onRequestClose={handleCloseTeamModal}
        >
          <TouchableWithoutFeedback onPress={handleCloseTeamModal}>
            <View style={[styles.container, { backgroundColor: "#5e18ebff" }]}>
              <View style={styles.teamsVerticalContainer}>
                <View style={styles.teamBoxVertical}>
                  <Animated.Text
                    style={[
                      styles.teamName,
                      { transform: [{ scale: teamNameScaleAnim }] },
                    ]}
                  >
                    {team1Name}
                  </Animated.Text>
                  {team1.map((name, idx) => (
                    <Text key={idx} style={styles.playerName}>
                      {name}
                    </Text>
                  ))}
                </View>
                <Text
                  style={[
                    styles.vsTextVertical,
                    {
                      marginVertical: Math.max(
                        verticalScale(20),
                        verticalScale(100) -
                          Math.max(team1.length, team2.length) *
                            verticalScale(12)
                      ),
                    },
                  ]}
                >
                  VS
                </Text>
                <View style={styles.teamBoxVerticalBottom}>
                  <Animated.Text
                    style={[
                      styles.teamName,
                      { transform: [{ scale: teamNameScaleAnim }] },
                    ]}
                  >
                    {team2Name}
                  </Animated.Text>
                  {team2.map((name, idx) => (
                    <Text key={idx} style={styles.playerName}>
                      {name}
                    </Text>
                  ))}
                </View>
              </View>
              <Text style={styles.tapToContinueText}>
                Tap anywhere to continue
              </Text>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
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
    top: getResponsiveSpacing(
      DEVICE_SIZES.IPHONE_SE_1
        ? 25
        : DEVICE_SIZES.IPHONE_SE_2_3
        ? 35
        : DEVICE_SIZES.IPHONE_PRO_MAX
        ? 30
        : 30
    ),
    right: DEVICE_SIZES.IPHONE_SE_1
      ? 20
      : DEVICE_SIZES.IPHONE_SE_2_3
      ? 20
      : DEVICE_SIZES.IPHONE_PRO_MAX
      ? 10
      : 15,
    width: getResponsiveSize(36),
    height: getResponsiveSize(36),
    borderRadius: getResponsiveSize(18),
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  crossIcon: {
    fontSize: getResponsiveSize(22),
    color: AppColors.white,
    fontFamily: getFontFamily("Catamaran", "700"),
  },
  infoButton: {
    position: "absolute",
    top: getResponsiveSpacing(
      DEVICE_SIZES.IPHONE_SE_1
        ? 25
        : DEVICE_SIZES.IPHONE_SE_2_3
        ? 35
        : DEVICE_SIZES.IPHONE_PRO_MAX
        ? 30
        : 30
    ),
    left: DEVICE_SIZES.IPHONE_SE_1
      ? 20
      : DEVICE_SIZES.IPHONE_SE_2_3
      ? 20
      : DEVICE_SIZES.IPHONE_PRO_MAX
      ? 10
      : 15,
    width: getResponsiveSize(36),
    height: getResponsiveSize(36),
    borderRadius: getResponsiveSize(18),
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },

  teamsVerticalContainer: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    // Removed marginTop and marginBottom for better spacing control
  },
  teamBoxVertical: {
    alignItems: "center",
    width: "100%",
    flex: 1,
    justifyContent: "flex-end",
    // Removed marginTop and marginVertical
  },
  teamBoxVerticalBottom: {
    alignItems: "center",
    width: "100%",
    flex: 1,
    justifyContent: "flex-start",
    // Removed marginBottom and marginVertical
  },
  vsTextVertical: {
    fontSize: getResponsiveFontSize(55),
    color: AppColors.white,
    fontFamily: getFontFamily("Catamaran", "900"),
    // marginVertical will be set dynamically
    textAlign: "center",
    letterSpacing: -7,
    width: "100%",
  },
  teamName: {
    fontSize: getResponsiveFontSize(44),
    fontFamily: getFontFamily("Catamaran", "900"),
    color: AppColors.white,
    marginBottom: verticalScale(-10),
  },
  playerName: {
    fontSize: getResponsiveFontSize(22),
    color: AppColors.white,
    fontFamily: getFontFamily("Catamaran", "400"),
    marginBottom: verticalScale(-5),
    opacity: 0.8,
  },
  tapToStart: {
    position: "absolute",
    bottom: verticalScale(40),
    width: "100%",
    textAlign: "center",
    color: AppColors.white,
    fontSize: getResponsiveFontSize(18),
    opacity: 0.7,
    fontFamily: getFontFamily("Catamaran", "400"),
  },
  gameContent: {
    alignItems: "center",
    paddingHorizontal: getResponsiveSpacing(20),
    position: "absolute",
    left: 0,
    right: 0,
    top: "50%",
    transform: [{ translateY: -getResponsiveSize(81) }], // Half of the total height to center perfectly
  },
  centeredGameContent: {
    alignItems: "center",
    paddingHorizontal: getResponsiveSpacing(20),
    position: "absolute",
    left: 0,
    right: 0,
    top: "50%",
    transform: [{ translateY: -getResponsiveSize(60) }], // Perfect centering when no title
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
    // textShadowColor: "rgba(0, 0, 0, 0.5)",
    // textShadowOffset: { width: 2, height: 2 },
    // textShadowRadius: 4,
    letterSpacing: 2,
    // fontWeight: "bold",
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
    minHeight: getResponsiveSize(120),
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

  tapToContinueText: {
    position: "absolute",
    bottom: verticalScale(40),
    width: "100%",
    textAlign: "center",
    color: AppColors.white,
    fontSize: getResponsiveFontSize(18),
    opacity: 0.7,
    fontFamily: getFontFamily("Catamaran", "400"),
  },
});
