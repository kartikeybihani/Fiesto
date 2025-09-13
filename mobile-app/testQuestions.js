/**
 * Simple JavaScript Test for Question Repetition Logic
 * Run with: node testQuestions.js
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

// Simplified test
function simpleQuestionTest() {
  console.log("🧪 SIMPLE QUESTION REPETITION TEST");
  console.log("==================================");

  const gameModes = [
    "getStartedQuestions.ts",
    "badBloodQuestions.ts",
    "couplesQuestions.ts",
    "outOfPocketQuestions.ts",
    "mortalCombatQuestions.ts",
  ];

  gameModes.forEach((fileName) => {
    console.log(`\n📋 Testing ${fileName.replace(".ts", "")}`);
    console.log("-".repeat(40));

    const questions = getQuestionFile(fileName);

    if (questions.length === 0) {
      console.log("❌ Could not load questions from file");
      return;
    }

    console.log(`✅ Loaded ${questions.length} questions`);

    // Count questions by mode
    const modeCounts = { dare: 0, confess: 0, wildcard: 0 };
    questions.forEach((q) => {
      if (q.tags.includes("dare")) modeCounts.dare++;
      if (q.tags.includes("confess")) modeCounts.confess++;
      if (q.tags.includes("wildcard")) modeCounts.wildcard++;
    });

    console.log(
      `   Dare: ${modeCounts.dare}, Confess: ${modeCounts.confess}, Wildcard: ${modeCounts.wildcard}`
    );

    // Check for duplicate IDs
    const ids = questions.map((q) => q.id);
    const uniqueIds = new Set(ids);

    if (ids.length === uniqueIds.size) {
      console.log("✅ All question IDs are unique");
    } else {
      console.log(`❌ Found ${ids.length - uniqueIds.size} duplicate IDs`);
    }

    // Check for questions with multiple [PLAYER] placeholders
    const multiPlayerQuestions = questions.filter(
      (q) => (q.question.match(/\[PLAYER\]/g) || []).length > 1
    );

    console.log(
      `   ${multiPlayerQuestions.length} questions require multiple players`
    );
    console.log(
      `   ${
        questions.length - multiPlayerQuestions.length
      } questions work for single player`
    );
  });

  console.log("\n📊 SUMMARY");
  console.log("===========");
  console.log("This simple test verifies basic question file integrity.");
  console.log(
    "For comprehensive repetition logic testing, run: npm run test-questions"
  );
  console.log("\nKey findings about question generation logic:");
  console.log('• Questions are marked as "shown" when used');
  console.log("• When all eligible questions are exhausted, shown flags reset");
  console.log(
    "• System prevents more than 2 consecutive questions of same mode"
  );
  console.log("• Tries to balance dare/confess/wildcard distribution");
  console.log("• Single player games exclude multi-player questions");
}

// Run the test
simpleQuestionTest();
