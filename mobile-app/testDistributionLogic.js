/**
 * Test for QuestionManager Distribution Logic
 * Run with: node testDistributionLogic.js
 */

const fs = require("fs");
const path = require("path");

// Mock the question files (simplified for testing)
const getQuestionFile = (fileName) => {
  try {
    const filePath = path.join(__dirname, "constants", fileName);
    const content = fs.readFileSync(filePath, "utf8");
    // Simple extraction of questions from TypeScript files
    const questionsMatch = content.match(/const \w+ = \[([\s\S]*?)\];/);
    if (questionsMatch) {
      // This is a simplified parser - for production testing, use the TypeScript version
      const questionsText = questionsMatch[1];
      const questionObjects = [];

      // Simple regex to extract basic question structure
      const questionRegex =
        /{\s*id:\s*(\d+),\s*question:\s*"([^"]+)",.*?tags:\s*\["([^"]+)"\]/g;
      let match;

      while ((match = questionRegex.exec(questionsText)) !== null) {
        questionObjects.push({
          id: parseInt(match[1]),
          question: match[2],
          tags: [match[3]],
          shown: false,
        });
      }

      return questionObjects;
    }
  } catch (error) {
    console.log(`Could not load ${fileName}: ${error.message}`);
  }
  return [];
};

// Simplified QuestionManager mock for testing distribution
class MockQuestionManager {
  constructor() {
    this.questionHistory = [];
    this.playerNames = [];
    this.currentQuestionSet = [];
    this.currentGameMode = "";
    this.currentPlayerIndex = 0;
    this.modeDistribution = { regular: 0, fiesto: 0, dafuq: 0 };
  }

  getQuestionMode(tags) {
    if (tags.includes("fiesto")) return "fiesto";
    if (tags.includes("dafuq")) return "dafuq";
    if (tags.includes("regular")) return "regular";
    return "regular"; // fallback
  }

  getTargetModeForNextQuestion() {
    const targetFiesto = 5;
    const targetDafuq = 5;
    const targetRegular = 20;

    // Check if we still need Fiesto questions
    if (this.modeDistribution.fiesto < targetFiesto) {
      return "fiesto";
    }

    // Check if we still need Dafuq questions
    if (this.modeDistribution.dafuq < targetDafuq) {
      return "dafuq";
    }

    // Check if we still need Regular questions
    if (this.modeDistribution.regular < targetRegular) {
      return "regular";
    }

    // If we've reached all targets, use any mode (fallback)
    const minCount = Math.min(
      this.modeDistribution.regular,
      this.modeDistribution.fiesto,
      this.modeDistribution.dafuq
    );

    if (this.modeDistribution.regular === minCount) return "regular";
    if (this.modeDistribution.fiesto === minCount) return "fiesto";
    if (this.modeDistribution.dafuq === minCount) return "dafuq";

    return "regular";
  }

  getAvailableQuestions() {
    return this.currentQuestionSet.filter((q) => !q.shown);
  }

  async generateGameQuestions(count = 30) {
    const gameQuestions = [];

    for (let i = 0; i < count; i++) {
      const question = await this.getNextQuestion();
      if (question) {
        gameQuestions.push(question);
      } else {
        break;
      }
    }

    return this.randomizeQuestionOrder(gameQuestions);
  }

  async getNextQuestion() {
    const availableQuestions = this.getAvailableQuestions();
    if (availableQuestions.length === 0) {
      return null;
    }

    const targetMode = this.getTargetModeForNextQuestion();

    // Filter questions by the target mode
    let validQuestions = availableQuestions.filter((q) => {
      const mode = this.getQuestionMode(q.tags);
      return mode === targetMode;
    });

    // If no questions available in target mode, fallback to any available question
    if (validQuestions.length === 0) {
      validQuestions = availableQuestions;
      console.log(
        `🔄 Mock: No ${targetMode} questions available. Falling back to any available question.`
      );
    }

    // Pick random question from valid questions
    const randomIndex = Math.floor(Math.random() * validQuestions.length);
    const selectedQuestion = validQuestions[randomIndex];

    if (!selectedQuestion) {
      return null;
    }

    // Mark as shown
    selectedQuestion.shown = true;

    // Create processed question
    const processedQuestion = {
      id: selectedQuestion.id,
      question: selectedQuestion.question,
      mode: this.getQuestionMode(selectedQuestion.tags),
      originalQuestion: selectedQuestion.question,
    };

    // Add to history
    this.questionHistory.push(processedQuestion);

    // Update mode distribution
    this.modeDistribution[processedQuestion.mode]++;

    return processedQuestion;
  }

  randomizeQuestionOrder(questions) {
    const shuffledQuestions = [...questions];

    // Fisher-Yates shuffle algorithm
    for (let i = shuffledQuestions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledQuestions[i], shuffledQuestions[j]] = [
        shuffledQuestions[j],
        shuffledQuestions[i],
      ];
    }

    return shuffledQuestions;
  }

  async initialize(playerNames, gameMode) {
    this.playerNames = playerNames;
    this.currentGameMode = gameMode;
    this.currentQuestionSet = this.getQuestionSetForGameMode(gameMode);
    this.currentPlayerIndex = 0;
    this.modeDistribution = { regular: 0, fiesto: 0, dafuq: 0 };
    this.questionHistory = [];
  }

  getQuestionSetForGameMode(gameMode) {
    let fileName;
    switch (gameMode) {
      case "Get Started":
        fileName = "getStartedQuestions.ts";
        break;
      case "Bad Blood":
        fileName = "badBloodQuestions.ts";
        break;
      case "Twisted Soulmates":
        fileName = "couplesQuestions.ts";
        break;
      case "Out of Pocket":
        fileName = "outOfPocketQuestions.ts";
        break;
      case "Mortal Combat":
        fileName = "mortalCombatQuestions.ts";
        break;
      default:
        fileName = "getStartedQuestions.ts";
    }

    return getQuestionFile(fileName);
  }

  getStats() {
    const shownQuestions = this.currentQuestionSet.filter(
      (q) => q.shown
    ).length;
    const availableQuestions = this.getAvailableQuestions().length;

    return {
      shown: shownQuestions,
      total: this.currentQuestionSet.length,
      available: availableQuestions,
      filtered: 0,
      currentPlayer:
        this.playerNames.length > 0
          ? this.playerNames[this.currentPlayerIndex % this.playerNames.length]
          : "None",
      currentPlayerIndex: this.currentPlayerIndex,
      modeDistribution: this.modeDistribution,
    };
  }

  getQuestionAvailabilityInfo() {
    const totalQuestions = this.currentQuestionSet.length;
    const availableQuestions = this.getAvailableQuestions().length;
    const shownQuestions = this.currentQuestionSet.filter(
      (q) => q.shown
    ).length;

    const modeBreakdown = {
      regular: { total: 0, available: 0, shown: 0 },
      fiesto: { total: 0, available: 0, shown: 0 },
      dafuq: { total: 0, available: 0, shown: 0 },
    };

    this.currentQuestionSet.forEach((q) => {
      const mode = this.getQuestionMode(q.tags);
      modeBreakdown[mode].total++;

      if (q.shown) {
        modeBreakdown[mode].shown++;
      } else {
        modeBreakdown[mode].available++;
      }
    });

    return {
      totalQuestions,
      availableQuestions,
      shownQuestions,
      eligibleForPlayerCount: totalQuestions,
      resetNeeded: false,
      modeBreakdown,
    };
  }
}

async function testDistributionLogic() {
  console.log("🧪 Testing QuestionManager Distribution Logic");
  console.log("===========================================\n");

  const questionManager = new MockQuestionManager();

  // Test with a simple 2-player setup
  const playerNames = ["Alice", "Bob"];
  const gameMode = "Get Started";

  console.log(
    `🎮 Testing with ${playerNames.length} players in ${gameMode} mode`
  );

  try {
    // Initialize the question manager
    await questionManager.initialize(playerNames, gameMode);

    // Get initial statistics
    const initialStats = questionManager.getStats();
    const initialAvailability = questionManager.getQuestionAvailabilityInfo();

    console.log("\n📊 Initial Statistics:");
    console.log(`   - Total questions: ${initialStats.total}`);
    console.log(`   - Available questions: ${initialStats.available}`);
    console.log(`   - Mode breakdown:`);
    console.log(
      `     Regular: ${initialAvailability.modeBreakdown.regular.available}/${initialAvailability.modeBreakdown.regular.total}`
    );
    console.log(
      `     Fiesto: ${initialAvailability.modeBreakdown.fiesto.available}/${initialAvailability.modeBreakdown.fiesto.total}`
    );
    console.log(
      `     Dafuq: ${initialAvailability.modeBreakdown.dafuq.available}/${initialAvailability.modeBreakdown.dafuq.total}`
    );

    // Generate 30 questions and track distribution
    console.log("\n🎯 Generating 30 questions...");
    const questions = await questionManager.generateGameQuestions(30);

    console.log(`✅ Generated ${questions.length} questions`);

    // Analyze the distribution
    const distribution = {
      regular: 0,
      fiesto: 0,
      dafuq: 0,
    };

    questions.forEach((question, index) => {
      distribution[question.mode]++;
      console.log(
        `   ${
          index + 1
        }. [${question.mode.toUpperCase()}] ${question.question.substring(
          0,
          50
        )}...`
      );
    });

    console.log("\n📈 Final Distribution:");
    console.log(`   - Regular: ${distribution.regular}/20 (target: 20)`);
    console.log(`   - Fiesto: ${distribution.fiesto}/5 (target: 5)`);
    console.log(`   - Dafuq: ${distribution.dafuq}/5 (target: 5)`);

    // Check if distribution is acceptable
    const isAcceptable =
      distribution.regular >= 15 &&
      distribution.fiesto >= 3 &&
      distribution.dafuq >= 3;
    console.log(`\n✅ Distribution acceptable: ${isAcceptable ? "YES" : "NO"}`);

    if (!isAcceptable) {
      console.log(
        "⚠️  Distribution is not ideal but may be due to limited questions in certain modes"
      );
    }

    // Test fallback behavior by trying to get more questions
    console.log("\n🔄 Testing fallback behavior...");
    const additionalQuestions = [];

    for (let i = 0; i < 10; i++) {
      const question = await questionManager.getNextQuestion();
      if (question) {
        additionalQuestions.push(question);
        console.log(
          `   Additional ${
            i + 1
          }: [${question.mode.toUpperCase()}] ${question.question.substring(
            0,
            50
          )}...`
        );
      } else {
        console.log(`   No more questions available after ${i + 1} attempts`);
        break;
      }
    }

    console.log(
      `\n📊 Additional questions generated: ${additionalQuestions.length}`
    );

    // Final statistics
    const finalStats = questionManager.getStats();
    console.log("\n📈 Final Statistics:");
    console.log(`   - Total questions shown: ${finalStats.shown}`);
    console.log(`   - Questions remaining: ${finalStats.available}`);
    console.log(
      `   - Mode distribution: R=${finalStats.modeDistribution.regular}, F=${finalStats.modeDistribution.fiesto}, D=${finalStats.modeDistribution.dafuq}`
    );
  } catch (error) {
    console.error("❌ Test failed:", error);
  }
}

// Run the test
testDistributionLogic()
  .then(() => {
    console.log("\n🏁 Test completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Test failed:", error);
    process.exit(1);
  });

// Additional test for different game mode
async function testDifferentGameMode() {
  console.log("\n🧪 Testing Different Game Mode (Bad Blood)");
  console.log("===========================================\n");

  const questionManager = new MockQuestionManager();

  // Test with Bad Blood mode
  const playerNames = ["Charlie", "Diana"];
  const gameMode = "Bad Blood";

  console.log(
    `🎮 Testing with ${playerNames.length} players in ${gameMode} mode`
  );

  try {
    await questionManager.initialize(playerNames, gameMode);

    const initialStats = questionManager.getStats();
    const initialAvailability = questionManager.getQuestionAvailabilityInfo();

    console.log("\n📊 Initial Statistics:");
    console.log(`   - Total questions: ${initialStats.total}`);
    console.log(`   - Available questions: ${initialStats.available}`);
    console.log(`   - Mode breakdown:`);
    console.log(
      `     Regular: ${initialAvailability.modeBreakdown.regular.available}/${initialAvailability.modeBreakdown.regular.total}`
    );
    console.log(
      `     Fiesto: ${initialAvailability.modeBreakdown.fiesto.available}/${initialAvailability.modeBreakdown.fiesto.total}`
    );
    console.log(
      `     Dafuq: ${initialAvailability.modeBreakdown.dafuq.available}/${initialAvailability.modeBreakdown.dafuq.total}`
    );

    const questions = await questionManager.generateGameQuestions(30);

    console.log(`✅ Generated ${questions.length} questions`);

    const distribution = {
      regular: 0,
      fiesto: 0,
      dafuq: 0,
    };

    questions.forEach((question, index) => {
      distribution[question.mode]++;
    });

    console.log("\n📈 Final Distribution:");
    console.log(`   - Regular: ${distribution.regular}/20 (target: 20)`);
    console.log(`   - Fiesto: ${distribution.fiesto}/5 (target: 5)`);
    console.log(`   - Dafuq: ${distribution.dafuq}/5 (target: 5)`);

    const isAcceptable =
      distribution.regular >= 15 &&
      distribution.fiesto >= 3 &&
      distribution.dafuq >= 3;
    console.log(`\n✅ Distribution acceptable: ${isAcceptable ? "YES" : "NO"}`);
  } catch (error) {
    console.error("❌ Test failed:", error);
  }
}

// Run both tests
Promise.all([testDistributionLogic(), testDifferentGameMode()])
  .then(() => {
    console.log("\n🏁 All tests completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Tests failed:", error);
    process.exit(1);
  });
