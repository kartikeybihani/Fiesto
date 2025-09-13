import AsyncStorage from '@react-native-async-storage/async-storage';
import getStartedQuestions from '../constants/getStartedQuestions';
import badBloodQuestions from '../constants/badBloodQuestions';
import couplesQuestions from '../constants/couplesQuestions';
import outOfPocketQuestions from '../constants/outOfPocketQuestions';
import mortalCombatQuestions from '../constants/mortalCombatQuestions';

export interface ProcessedQuestion {
  id: number;
  question: string;
  mode: 'regular' | 'fiesto' | 'dafuq';
  originalQuestion: string;
}

interface TaggedQuestion {
  id: number;
  question: string;
  tags: string[];
  shown: boolean;
}

export class QuestionManager {
  private static instance: QuestionManager;
  private questionHistory: ProcessedQuestion[] = [];
  private playerNames: string[] = [];
  private currentQuestionSet: TaggedQuestion[] = [];
  private currentGameMode: string = '';
  private currentPlayerIndex: number = 0; // Track current player for sequential cycling
  private modeDistribution: { regular: number; fiesto: number; dafuq: number } = { regular: 0, fiesto: 0, dafuq: 0 };

  private constructor() {}

  static getInstance(): QuestionManager {
    if (!QuestionManager.instance) {
      QuestionManager.instance = new QuestionManager();
    }
    return QuestionManager.instance;
  }

  // Get storage key for persisting question state for each game mode
  private getStorageKey(gameMode: string): string {
    return `questionState_${gameMode.replace(/\s+/g, '_')}`;
  }

  // Save question shown state to AsyncStorage
  private async saveQuestionState(): Promise<void> {
    try {
      const shownQuestionIds = this.currentQuestionSet
        .filter(q => q.shown)
        .map(q => q.id);
      
      const storageKey = this.getStorageKey(this.currentGameMode);
      await AsyncStorage.setItem(storageKey, JSON.stringify(shownQuestionIds));
    } catch (error) {
      console.error('Error saving question state:', error);
    }
  }

  // Load question shown state from AsyncStorage
  private async loadQuestionState(): Promise<void> {
    try {
      const storageKey = this.getStorageKey(this.currentGameMode);
      const storedState = await AsyncStorage.getItem(storageKey);
      
      if (storedState) {
        const shownQuestionIds: number[] = JSON.parse(storedState);
        
        // Mark questions as shown based on stored state
        this.currentQuestionSet.forEach(question => {
          question.shown = shownQuestionIds.includes(question.id);
        });
      }
    } catch (error) {
      console.error('Error loading question state:', error);
      // Continue with fresh state if loading fails
    }
  }

  // Clear persisted question state for current game mode
  private async clearQuestionState(): Promise<void> {
    try {
      const storageKey = this.getStorageKey(this.currentGameMode);
      await AsyncStorage.removeItem(storageKey);
    } catch (error) {
      console.error('Error clearing question state:', error);
    }
  }

  // Get the appropriate question set based on game mode and tag them for tracking
  private getQuestionSetForGameMode(gameMode: string): TaggedQuestion[] {
    let questionSet: any[];
    switch (gameMode) {
      case 'Get Started':
        questionSet = getStartedQuestions;
        break;
      case 'Bad Blood':
        questionSet = badBloodQuestions;
        break;
      case 'Twisted Soulmates':
        questionSet = couplesQuestions;
        break;
      case 'Out of Pocket':
        questionSet = outOfPocketQuestions;
        break;
      case 'Mortal Combat':
        questionSet = mortalCombatQuestions;
        break;
      default:
        questionSet = getStartedQuestions; // fallback to default questions
    }

    // Convert to TaggedQuestion format with shown property
    return questionSet.map(q => ({
      ...q,
      shown: false
    }));
  }

  // Initialize the manager with player names and game mode
  async initialize(playerNames: string[], gameMode: string = ''): Promise<void> {
    this.playerNames = playerNames;
    this.currentGameMode = gameMode;
    this.currentQuestionSet = this.getQuestionSetForGameMode(gameMode);
    this.currentPlayerIndex = 0; // Reset player cycling for new game
    this.modeDistribution = { regular: 0, fiesto: 0, dafuq: 0 }; // Reset mode distribution for new game
    this.questionHistory = []; // Clear history for new game
    
    // Load persisted question state for this game mode
    await this.loadQuestionState();
  }

  // Get available questions (not yet shown)
  private getAvailableQuestions(): TaggedQuestion[] {
    return this.currentQuestionSet.filter(q => {
      // Filter out already shown questions
      if (q.shown) {
        return false;
      }
      
      // If there's only one player, filter out questions with multiple [PLAYER] placeholders
      if (this.playerNames.length === 1) {
        const playerPlaceholderCount = this.countPlayerPlaceholders(q.question);
        if (playerPlaceholderCount > 1) {
          return false;
        }
      }
      
      return true;
    });
  }



  // Helper method to count [PLAYER] placeholders in a question
  private countPlayerPlaceholders(questionText: string): number {
    const matches = questionText.match(/\[PLAYER\]/g);
    return matches ? matches.length : 0;
  }

  // Check if we need to reset (all questions shown) and reset tags if needed
  private async resetIfNeeded(): Promise<void> {
    // Get the total count of questions that would be available for this player count
    const totalAvailableQuestions = this.currentQuestionSet.filter(q => {
      // If there's only one player, filter out questions with multiple [PLAYER] placeholders
      if (this.playerNames.length === 1) {
        const playerPlaceholderCount = this.countPlayerPlaceholders(q.question);
        if (playerPlaceholderCount > 1) {
          return false;
        }
      }
      return true;
    });

    // Count how many eligible questions have been shown
    const shownEligibleQuestions = totalAvailableQuestions.filter(q => q.shown).length;

    // If all eligible questions have been shown, reset all shown flags
    if (shownEligibleQuestions >= totalAvailableQuestions.length) {
      this.currentQuestionSet.forEach(q => {
        q.shown = false;
      });
      
      // Clear persisted state since we're resetting
      await this.clearQuestionState();
    }
  }

  // Ensure enough questions are available for the requested count
  private async ensureEnoughQuestions(requiredCount: number): Promise<void> {
    const availableQuestions = this.getAvailableQuestions();
    
    // If we don't have enough questions, reset the pool
    if (availableQuestions.length < requiredCount) {
      console.log(`🔄 QuestionManager: Only ${availableQuestions.length} questions available, need ${requiredCount}. Resetting question pool.`);
      console.log(`📈 Game Mode: ${this.currentGameMode}, Players: ${this.playerNames.length}`);
      
      // Reset all questions to make them available again
      this.currentQuestionSet.forEach(q => {
        q.shown = false;
      });
      
      // Clear persisted state since we're resetting
      await this.clearQuestionState();
      
      // Reset mode distribution to maintain balance
      this.modeDistribution = { regular: 0, fiesto: 0, dafuq: 0 };
      
      // Verify we now have enough questions
      const newAvailableQuestions = this.getAvailableQuestions();
      console.log(`✅ Reset complete. Now have ${newAvailableQuestions.length} questions available.`);
      
      if (newAvailableQuestions.length < requiredCount) {
        console.warn(`⚠️ QuestionManager: After reset, only ${newAvailableQuestions.length} questions available for ${requiredCount} required. This may cause issues.`);
      }
    }
  }

  // Handle mid-game question shortage by resetting and continuing
  async handleMidGameQuestionShortage(): Promise<void> {
    const availableQuestions = this.getAvailableQuestions();
    
    // Only reset if we're running very low on questions (less than 10% of total questions)
    const totalQuestions = this.currentQuestionSet.length;
    const lowThreshold = Math.max(5, Math.floor(totalQuestions * 0.1)); // At least 5, or 10% of total
    
    if (availableQuestions.length < lowThreshold) {
      console.log(`🔄 QuestionManager: Running low on questions (${availableQuestions.length} available, threshold: ${lowThreshold}). Resetting question pool mid-game.`);
      console.log(`📈 Game Mode: ${this.currentGameMode}, Players: ${this.playerNames.length}`);
      
      // Reset all questions to make them available again
      this.currentQuestionSet.forEach(q => {
        q.shown = false;
      });
      
      // Clear persisted state since we're resetting
      await this.clearQuestionState();
      
      // Reset mode distribution to maintain balance
      this.modeDistribution = { regular: 0, fiesto: 0, dafuq: 0 };
      
      console.log(`✅ Mid-game reset complete. Now have ${this.getAvailableQuestions().length} questions available.`);
    }
  }

  // Get the mode from question tags
  private getQuestionMode(questionTags: string[]): 'regular' | 'fiesto' | 'dafuq' {
    if (questionTags.includes('fiesto')) return 'fiesto';
    if (questionTags.includes('dafuq')) return 'dafuq';
    if (questionTags.includes('regular')) return 'regular';
    return 'regular'; // fallback
  }



  // Replace [PLAYER] with sequential player names, cycling through all players
  private replacePlayerPlaceholder(questionText: string): string {
    if (!questionText.includes('[PLAYER]') || this.playerNames.length === 0) {
      return questionText;
    }

    // Replace all [PLAYER] instances with sequential player names
    let result = questionText;
    const playerMatches = questionText.match(/\[PLAYER\]/g);
    
    if (playerMatches) {
      const usedPlayersInThisQuestion: string[] = [];
      
      playerMatches.forEach(() => {
        // For multiple [PLAYER] in same question, try to use different players
        let playerToUse: string;
        let attempts = 0;
        
        do {
          playerToUse = this.playerNames[this.currentPlayerIndex % this.playerNames.length];
          this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.playerNames.length;
          attempts++;
          
          // If we've tried all players or this is the first player in the question, use this player
          if (attempts >= this.playerNames.length || usedPlayersInThisQuestion.length === 0) {
            break;
          }
        } while (usedPlayersInThisQuestion.includes(playerToUse) && this.playerNames.length > 1);
        
        usedPlayersInThisQuestion.push(playerToUse);
        result = result.replace('[PLAYER]', playerToUse);
      });
    }
    
    return result;
  }

  // Get next question following all constraints
  async getNextQuestion(): Promise<ProcessedQuestion | null> {
    await this.resetIfNeeded();
    
    const availableQuestions = this.getAvailableQuestions();
    if (availableQuestions.length === 0) {
      return null; // This shouldn't happen after reset, but safety check
    }

    // Determine which mode we need based on current distribution
    const targetMode = this.getTargetModeForNextQuestion();
    
    // Filter questions by the target mode
    let validQuestions = availableQuestions.filter(q => {
      const mode = this.getQuestionMode(q.tags);
      return mode === targetMode;
    });

    // If no questions available in target mode, try fallback to other modes
    // but still maintain the game mode context (don't fall back to any question)
    if (validQuestions.length === 0) {
      // Try to find questions from other modes that are still within the same game mode
      // This ensures we stay within the current game mode's question set
      validQuestions = availableQuestions;
      
      // Log the fallback for debugging
      console.log(`🔄 QuestionManager: No ${targetMode} questions available. Falling back to any available question in ${this.currentGameMode} mode.`);
      console.log(`📊 Current distribution: Regular=${this.modeDistribution.regular}, Fiesto=${this.modeDistribution.fiesto}, Dafuq=${this.modeDistribution.dafuq}`);
    }

    // Pick random question from valid questions
    const randomIndex = Math.floor(Math.random() * validQuestions.length);
    const selectedQuestion = validQuestions[randomIndex];
    
    // Safety check (should not happen with proper logic above)
    if (!selectedQuestion) {
      return null;
    }
    
    // Mark as shown
    selectedQuestion.shown = true;
    
    // Save state to persistent storage
    await this.saveQuestionState();
    
    // Create processed question
    const processedQuestion: ProcessedQuestion = {
      id: selectedQuestion.id,
      question: this.replacePlayerPlaceholder(selectedQuestion.question),
      mode: this.getQuestionMode(selectedQuestion.tags),
      originalQuestion: selectedQuestion.question
    };

    // Add to history
    this.questionHistory.push(processedQuestion);
    
    // Update mode distribution
    this.modeDistribution[processedQuestion.mode]++;
    
    // Keep history manageable (last 10 questions for consecutive checking)
    if (this.questionHistory.length > 10) {
      this.questionHistory = this.questionHistory.slice(-10);
    }
    
    return processedQuestion;
  }

  // Determine which mode we need for the next question based on target distribution
  private getTargetModeForNextQuestion(): 'regular' | 'fiesto' | 'dafuq' {
    const totalQuestions = this.questionHistory.length;
    
    // Target distribution: 5 Fiesto, 5 Dafuq, 20 Regular (30 total)
    const targetFiesto = 5;
    const targetDafuq = 5;
    const targetRegular = 20;
    
    // Check if we still need Fiesto questions
    if (this.modeDistribution.fiesto < targetFiesto) {
      return 'fiesto';
    }
    
    // Check if we still need Dafuq questions
    if (this.modeDistribution.dafuq < targetDafuq) {
      return 'dafuq';
    }
    
    // Check if we still need Regular questions
    if (this.modeDistribution.regular < targetRegular) {
      return 'regular';
    }
    
    // If we've reached all targets, use any mode (fallback)
    // Prefer the mode with the least questions to maintain balance
    const minCount = Math.min(this.modeDistribution.regular, this.modeDistribution.fiesto, this.modeDistribution.dafuq);
    
    if (this.modeDistribution.regular === minCount) return 'regular';
    if (this.modeDistribution.fiesto === minCount) return 'fiesto';
    if (this.modeDistribution.dafuq === minCount) return 'dafuq';
    
    // Default fallback
    return 'regular';
  }

  // Generate a batch of questions for game initialization with proper distribution
  async generateGameQuestions(count: number = 30): Promise<ProcessedQuestion[]> {
    // Check for mid-game question shortage before generating
    await this.handleMidGameQuestionShortage();
    
    // Ensure we have enough questions available before generating
    await this.ensureEnoughQuestions(count);
    
    // Generate questions with proper distribution: 5 Fiesto, 5 Dafuq, 20 Regular
    const gameQuestions: ProcessedQuestion[] = [];
    
    // Generate questions in the required distribution
    for (let i = 0; i < count; i++) {
      const question = await this.getNextQuestion();
      if (question) {
        gameQuestions.push(question);
      } else {
        // If we can't get a question, log error and break to prevent infinite loop
        console.error(`QuestionManager: Failed to get question ${i + 1} of ${count}. Stopping generation.`);
        break;
      }
    }
    
    // Randomize the order of questions while maintaining the distribution
    return this.randomizeQuestionOrder(gameQuestions);
  }

  // Randomize the order of questions while ensuring proper distribution
  private randomizeQuestionOrder(questions: ProcessedQuestion[]): ProcessedQuestion[] {
    // Create a copy to avoid mutating the original array
    const shuffledQuestions = [...questions];
    
    // Fisher-Yates shuffle algorithm
    for (let i = shuffledQuestions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledQuestions[i], shuffledQuestions[j]] = [shuffledQuestions[j], shuffledQuestions[i]];
    }
    
    return shuffledQuestions;
  }

  // Get statistics for debugging
  getStats(): { 
    shown: number; 
    total: number; 
    available: number; 
    filtered: number;
    currentPlayer: string;
    currentPlayerIndex: number;
    modeDistribution: { regular: number; fiesto: number; dafuq: number };
  } {
    // Calculate total questions available for current player count
    const totalAvailableForPlayerCount = this.currentQuestionSet.filter(q => {
      if (this.playerNames.length === 1) {
        const playerPlaceholderCount = this.countPlayerPlaceholders(q.question);
        if (playerPlaceholderCount > 1) {
          return false;
        }
      }
      return true;
    }).length;

    const currentlyAvailable = this.getAvailableQuestions().length;
    const shownQuestions = this.currentQuestionSet.filter(q => q.shown).length;
    
    return {
      shown: shownQuestions,
      total: this.currentQuestionSet.length,
      available: currentlyAvailable,
      filtered: this.currentQuestionSet.length - totalAvailableForPlayerCount,
      currentPlayer: this.playerNames.length > 0 ? this.playerNames[this.currentPlayerIndex % this.playerNames.length] : 'None',
      currentPlayerIndex: this.currentPlayerIndex,
      modeDistribution: this.modeDistribution
    };
  }

  // Check if enough questions are available for a game
  async canGenerateGameQuestions(count: number): Promise<{ canGenerate: boolean; available: number; required: number }> {
    const availableQuestions = this.getAvailableQuestions();
    const canGenerate = availableQuestions.length >= count;
    
    return {
      canGenerate,
      available: availableQuestions.length,
      required: count
    };
  }

  // Get detailed question availability information
  getQuestionAvailabilityInfo(): {
    totalQuestions: number;
    availableQuestions: number;
    shownQuestions: number;
    eligibleForPlayerCount: number;
    resetNeeded: boolean;
    modeBreakdown: {
      regular: { total: number; available: number; shown: number };
      fiesto: { total: number; available: number; shown: number };
      dafuq: { total: number; available: number; shown: number };
    };
  } {
    const totalQuestions = this.currentQuestionSet.length;
    const availableQuestions = this.getAvailableQuestions().length;
    const shownQuestions = this.currentQuestionSet.filter(q => q.shown).length;
    
    // Calculate how many questions are eligible for current player count
    const eligibleForPlayerCount = this.currentQuestionSet.filter(q => {
      if (this.playerNames.length === 1) {
        const playerPlaceholderCount = this.countPlayerPlaceholders(q.question);
        if (playerPlaceholderCount > 1) {
          return false;
        }
      }
      return true;
    }).length;
    
    const resetNeeded = shownQuestions >= eligibleForPlayerCount;
    
    // Calculate mode breakdown
    const modeBreakdown = {
      regular: { total: 0, available: 0, shown: 0 },
      fiesto: { total: 0, available: 0, shown: 0 },
      dafuq: { total: 0, available: 0, shown: 0 }
    };
    
    this.currentQuestionSet.forEach(q => {
      const mode = this.getQuestionMode(q.tags);
      modeBreakdown[mode].total++;
      
      if (q.shown) {
        modeBreakdown[mode].shown++;
      } else {
        // Check if this question would be available for current player count
        if (this.playerNames.length === 1) {
          const playerPlaceholderCount = this.countPlayerPlaceholders(q.question);
          if (playerPlaceholderCount <= 1) {
            modeBreakdown[mode].available++;
          }
        } else {
          modeBreakdown[mode].available++;
        }
      }
    });
    
    return {
      totalQuestions,
      availableQuestions,
      shownQuestions,
      eligibleForPlayerCount,
      resetNeeded,
      modeBreakdown
    };
  }

  // Reset all tracking (for debugging or manual reset)
  async resetAll(): Promise<void> {
    // Reset all shown flags
    this.currentQuestionSet.forEach(q => {
      q.shown = false;
    });
    this.questionHistory = [];
    this.currentPlayerIndex = 0; // Reset player cycling
    this.modeDistribution = { regular: 0, fiesto: 0, dafuq: 0 }; // Reset mode distribution
    
    // Clear persistent storage
    await this.clearQuestionState();
  }

  // Reset mode distribution for new game (call this when game ends)
  resetModeDistribution(): void {
    this.modeDistribution = { regular: 0, fiesto: 0, dafuq: 0 };
  }

  // Clean restart for a completely fresh game experience
  async freshStart(): Promise<void> {
    // Reset all shown flags for completely fresh questions
    this.currentQuestionSet.forEach(q => {
      q.shown = false;
    });
    this.questionHistory = [];
    this.currentPlayerIndex = 0;
    this.modeDistribution = { regular: 0, fiesto: 0, dafuq: 0 };
    
    // Clear persistent storage for fresh start
    await this.clearQuestionState();
  }

  // Test method to verify question availability system
  async testQuestionAvailability(): Promise<{
    beforeReset: { available: number; total: number };
    afterReset: { available: number; total: number };
    canGenerate30: boolean;
    canGenerate50: boolean;
  }> {
    const beforeReset = {
      available: this.getAvailableQuestions().length,
      total: this.currentQuestionSet.length
    };

    // Test ensureEnoughQuestions with a high number
    await this.ensureEnoughQuestions(50);

    const afterReset = {
      available: this.getAvailableQuestions().length,
      total: this.currentQuestionSet.length
    };

    const canGenerate30 = (await this.canGenerateGameQuestions(30)).canGenerate;
    const canGenerate50 = (await this.canGenerateGameQuestions(50)).canGenerate;

    return {
      beforeReset,
      afterReset,
      canGenerate30,
      canGenerate50
    };
  }
}

export default QuestionManager; 