/**
 * Comprehensive Test Suite for QuestionManager
 * Tests question repetition logic, reset functionality, and game integrity
 */

import QuestionManager, { ProcessedQuestion } from './QuestionManager';
import getStartedQuestions from '../constants/getStartedQuestions';
import badBloodQuestions from '../constants/badBloodQuestions';
import couplesQuestions from '../constants/couplesQuestions';
import outOfPocketQuestions from '../constants/outOfPocketQuestions';
import mortalCombatQuestions from '../constants/mortalCombatQuestions';

interface TestResult {
  testName: string;
  passed: boolean;
  details: string;
  data?: any;
}

interface GameModeTestResult {
  gameMode: string;
  totalQuestions: number;
  eligibleQuestions: number;
  cyclesCompleted: number;
  duplicatesFound: number;
  resetTriggered: boolean;
      modeDistribution: { regular: number; fiesto: number };
  results: TestResult[];
}

class QuestionManagerTester {
  private questionSets = {
    'Get Started': getStartedQuestions,
    'Bad Blood': badBloodQuestions,
    'Twisted Soulmates': couplesQuestions,
    'Out of Pocket': outOfPocketQuestions,
    'Mortal Combat': mortalCombatQuestions
  };

  /**
   * Count [PLAYER] placeholders in a question
   */
  private countPlayerPlaceholders(questionText: string): number {
    const matches = questionText.match(/\[PLAYER\]/g);
    return matches ? matches.length : 0;
  }

  /**
   * Get eligible questions for a specific player count
   */
  private getEligibleQuestions(gameMode: string, playerCount: number): any[] {
    const questionSet = this.questionSets[gameMode as keyof typeof this.questionSets];
    
    return questionSet.filter(q => {
      // If there's only one player, filter out questions with multiple [PLAYER] placeholders
      if (playerCount === 1) {
        const playerPlaceholderCount = this.countPlayerPlaceholders(q.question);
        if (playerPlaceholderCount > 1) {
          return false;
        }
      }
      return true;
    });
  }

  /**
   * Test a single game mode for question repetition
   */
  private async testGameModeRepetition(gameMode: string, playerCount: number = 2): Promise<GameModeTestResult> {
    const results: TestResult[] = [];
    const manager = QuestionManager.getInstance();
    
    // Create test players
    const playerNames = Array.from({ length: playerCount }, (_, i) => `Player${i + 1}`);
    
    // Initialize manager
    await manager.initialize(playerNames, gameMode);
    
    const eligibleQuestions = this.getEligibleQuestions(gameMode, playerCount);
    const totalQuestions = this.questionSets[gameMode as keyof typeof this.questionSets].length;
    
    const seenQuestions = new Set<number>();
    const questionHistory: ProcessedQuestion[] = [];
    let duplicatesFound = 0;
    let cyclesCompleted = 0;
    let resetTriggered = false;
    
    // Test generating questions until we see repetition or complete multiple cycles
    const maxQuestions = eligibleQuestions.length * 3; // Test for 3 complete cycles
    
    for (let i = 0; i < maxQuestions; i++) {
      const question = await manager.getNextQuestion();
      
      if (!question) {
        results.push({
          testName: 'Question Generation',
          passed: false,
          details: `Failed to generate question ${i + 1}`
        });
        break;
      }
      
      questionHistory.push(question);
      
      // Check if this is a duplicate
      if (seenQuestions.has(question.id)) {
        // Check if we've exhausted all eligible questions before seeing this repeat
        if (seenQuestions.size >= eligibleQuestions.length) {
          cyclesCompleted++;
          resetTriggered = true;
          seenQuestions.clear(); // Start tracking new cycle
        } else {
          duplicatesFound++;
          results.push({
            testName: 'Premature Repetition',
            passed: false,
            details: `Question ID ${question.id} repeated after only ${seenQuestions.size} unique questions (expected ${eligibleQuestions.length})`
          });
        }
      }
      
      seenQuestions.add(question.id);
      
      // If we've completed enough cycles, break
      if (cyclesCompleted >= 2) {
        break;
      }
    }
    
    // Analyze mode distribution
    const modeDistribution = { regular: 0, fiesto: 0, dafuq: 0 };
    questionHistory.forEach(q => {
      modeDistribution[q.mode]++;
    });
    
    // Test that no questions repeat within a single cycle
    const firstCycle = questionHistory.slice(0, eligibleQuestions.length);
    const firstCycleIds = firstCycle.map(q => q.id);
    const uniqueFirstCycleIds = new Set(firstCycleIds);
    
    results.push({
      testName: 'No Repetition in Single Cycle',
      passed: firstCycleIds.length === uniqueFirstCycleIds.size,
      details: `Generated ${firstCycleIds.length} questions, ${uniqueFirstCycleIds.size} unique`
    });
    
    // Test that all eligible questions were used before reset
    results.push({
      testName: 'All Eligible Questions Used',
      passed: uniqueFirstCycleIds.size >= eligibleQuestions.length || questionHistory.length < eligibleQuestions.length,
      details: `Used ${uniqueFirstCycleIds.size} unique questions out of ${eligibleQuestions.length} eligible`
    });
    
    // Test mode distribution balance (should be roughly equal)
    const totalGenerated = questionHistory.length;
    const maxModeCount = Math.max(modeDistribution.regular, modeDistribution.fiesto);
    const minModeCount = Math.min(modeDistribution.regular, modeDistribution.fiesto);
    const isBalanced = totalGenerated < 10 || (maxModeCount - minModeCount) <= Math.ceil(totalGenerated / 2 * 0.3); // Allow 30% variance for 2 modes
    
    results.push({
      testName: 'Mode Distribution Balance',
      passed: isBalanced,
      details: `Regular: ${modeDistribution.regular}, Fiesto: ${modeDistribution.fiesto}`,
      data: modeDistribution
    });
    
    return {
      gameMode,
      totalQuestions,
      eligibleQuestions: eligibleQuestions.length,
      cyclesCompleted,
      duplicatesFound,
      resetTriggered,
      modeDistribution,
      results
    };
  }

  /**
   * Test consecutive mode prevention
   */
  private async testConsecutiveModesPrevention(): Promise<TestResult> {
    const manager = QuestionManager.getInstance();
    await manager.initialize(['Player1', 'Player2'], 'Get Started');
    
    const questions: ProcessedQuestion[] = [];
    let consecutiveViolations = 0;
    
    // Generate 50 questions to test consecutive logic
    for (let i = 0; i < 50; i++) {
      const question = await manager.getNextQuestion();
      if (!question) break;
      
      questions.push(question);
      
      // Check for more than 2 consecutive same modes
      if (questions.length >= 3) {
        const lastThree = questions.slice(-3);
        if (lastThree.every(q => q.mode === lastThree[0].mode)) {
          consecutiveViolations++;
        }
      }
    }
    
    return {
      testName: 'Consecutive Modes Prevention',
      passed: consecutiveViolations === 0,
      details: `Found ${consecutiveViolations} violations of consecutive mode rule in ${questions.length} questions`
    };
  }

  /**
   * Test player placeholder replacement
   */
  private async testPlayerPlaceholderReplacement(): Promise<TestResult> {
    const manager = QuestionManager.getInstance();
    const playerNames = ['Alice', 'Bob', 'Charlie'];
    await manager.initialize(playerNames, 'Get Started');
    
    let placeholderFailures = 0;
    let playerDistribution: { [key: string]: number } = {};
    
    // Initialize player distribution tracking
    playerNames.forEach(name => {
      playerDistribution[name] = 0;
    });
    
    // Generate questions and check placeholder replacement
    for (let i = 0; i < 30; i++) {
      const question = await manager.getNextQuestion();
      if (!question) break;
      
      // Check if [PLAYER] still exists (shouldn't)
      if (question.question.includes('[PLAYER]')) {
        placeholderFailures++;
      }
      
      // Count player name occurrences
      playerNames.forEach(name => {
        const occurrences = (question.question.match(new RegExp(name, 'g')) || []).length;
        playerDistribution[name] += occurrences;
      });
    }
    
    return {
      testName: 'Player Placeholder Replacement',
      passed: placeholderFailures === 0,
      details: `${placeholderFailures} placeholder replacement failures. Player distribution: ${JSON.stringify(playerDistribution)}`,
      data: playerDistribution
    };
  }

  /**
   * Test single player filtering
   */
  private async testSinglePlayerFiltering(): Promise<TestResult> {
    const manager = QuestionManager.getInstance();
    await manager.initialize(['SinglePlayer'], 'Get Started');
    
    let multiPlayerQuestions = 0;
    
    // Generate questions for single player
    for (let i = 0; i < 20; i++) {
      const question = await manager.getNextQuestion();
      if (!question) break;
      
      // Check if question has multiple player references
      const playerCount = this.countPlayerPlaceholders(question.originalQuestion);
      if (playerCount > 1) {
        multiPlayerQuestions++;
      }
    }
    
    return {
      testName: 'Single Player Filtering',
      passed: multiPlayerQuestions === 0,
      details: `Found ${multiPlayerQuestions} questions with multiple player placeholders for single player game`
    };
  }

  /**
   * Run comprehensive test suite
   */
  public async runFullTestSuite(): Promise<void> {
    console.log('🧪 Starting QuestionManager Test Suite...\n');
    
    const allResults: (TestResult | GameModeTestResult)[] = [];
    
    // Test each game mode
    for (const gameMode of Object.keys(this.questionSets)) {
      console.log(`\n📋 Testing Game Mode: ${gameMode}`);
      console.log('=' .repeat(50));
      
      const result = await this.testGameModeRepetition(gameMode);
      allResults.push(result);
      
      console.log(`Total Questions: ${result.totalQuestions}`);
      console.log(`Eligible Questions: ${result.eligibleQuestions}`);
      console.log(`Cycles Completed: ${result.cyclesCompleted}`);
      console.log(`Duplicates Found: ${result.duplicatesFound}`);
      console.log(`Reset Triggered: ${result.resetTriggered}`);
      console.log(`Mode Distribution: Regular:${result.modeDistribution.regular}, Fiesto:${result.modeDistribution.fiesto}`);
      
      result.results.forEach(test => {
        const status = test.passed ? '✅' : '❌';
        console.log(`${status} ${test.testName}: ${test.details}`);
      });
    }
    
    // Test general functionality
    console.log('\n🔧 Testing General Functionality');
    console.log('=' .repeat(50));
    
    const generalTests = [
      await this.testConsecutiveModesPrevention(),
      await this.testPlayerPlaceholderReplacement(),
      await this.testSinglePlayerFiltering()
    ];
    
    generalTests.forEach(test => {
      allResults.push(test);
      const status = test.passed ? '✅' : '❌';
      console.log(`${status} ${test.testName}: ${test.details}`);
    });
    
    // Summary
    console.log('\n📊 Test Summary');
    console.log('=' .repeat(50));
    
    const totalTests = allResults.reduce((count, result) => {
      if ('results' in result) {
        return count + result.results.length;
      }
      return count + 1;
    }, 0);
    
    const passedTests = allResults.reduce((count, result) => {
      if ('results' in result) {
        return count + result.results.filter(r => r.passed).length;
      }
      return count + (result.passed ? 1 : 0);
    }, 0);
    
    console.log(`Total Tests: ${totalTests}`);
    console.log(`Passed: ${passedTests}`);
    console.log(`Failed: ${totalTests - passedTests}`);
    console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
  }

  /**
   * Quick test for a specific game mode
   */
  public async quickTest(gameMode: string, playerCount: number = 2): Promise<void> {
    console.log(`\n🎮 Quick Test: ${gameMode} with ${playerCount} players`);
    console.log('=' .repeat(50));
    
    const result = await this.testGameModeRepetition(gameMode, playerCount);
    
    console.log(`Total Questions in Set: ${result.totalQuestions}`);
    console.log(`Eligible for ${playerCount} players: ${result.eligibleQuestions}`);
    console.log(`Cycles Completed: ${result.cyclesCompleted}`);
    console.log(`Duplicates Found: ${result.duplicatesFound}`);
    console.log(`Reset Triggered: ${result.resetTriggered}`);
    
    result.results.forEach(test => {
      const status = test.passed ? '✅' : '❌';
      console.log(`${status} ${test.testName}: ${test.details}`);
    });
  }
}

export default QuestionManagerTester;

/**
 * QUESTION GENERATION LOGIC EXPLANATION:
 * 
 * 1. INITIALIZATION:
 *    - QuestionManager loads the appropriate question set based on game mode
 *    - All questions start with `shown: false`
 *    - Player names and mode distribution counters are reset
 * 
 * 2. QUESTION SELECTION PROCESS:
 *    a) Filter available questions (not shown + suitable for player count)
 *    b) Check if reset is needed (all eligible questions exhausted)
 *    c) Apply consecutive mode prevention (max 2 in a row)
 *    d) Try to balance mode distribution (prioritize underused modes)
 *    e) Randomly select from valid candidates
 *    f) Mark selected question as shown
 *    g) Replace [PLAYER] placeholders with actual names
 * 
 * 3. RESET LOGIC:
 *    - Triggered when all eligible questions have been shown
 *    - Resets all `shown` flags to false
 *    - Allows questions to be reused in subsequent cycles
 *    - Mode distribution is NOT reset (maintains balance across cycles)
 * 
 * 4. PLAYER CYCLING:
 *    - Sequential cycling through player names for [PLAYER] replacement
 *    - Attempts to use different players in same question when multiple [PLAYER] exist
 *    - Continues cycling across questions for fair distribution
 * 
 * 5. CONSTRAINTS:
 *    - No more than 2 consecutive questions of same mode
 *    - Equal distribution of dare/confess/wildcard modes
 *    - Single player games exclude multi-player questions
 *    - No question repetition until all eligible questions exhausted
 */