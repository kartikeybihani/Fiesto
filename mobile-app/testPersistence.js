/**
 * Demo script to show persistent question tracking
 * This simulates what happens when users close and reopen the app
 */

const fs = require("fs");
const path = require("path");

console.log("🔒 PERSISTENCE DEMO");
console.log("===================");
console.log(
  "This demonstrates how question state persists across app sessions.\n"
);

console.log("📱 SIMULATION: App Session Behavior");
console.log("------------------------------------");

// Simulate AsyncStorage file paths for different game modes
const simulatedStorage = {
  questionState_Get_Started: path.join(__dirname, ".test_storage_get_started"),
  questionState_Bad_Blood: path.join(__dirname, ".test_storage_bad_blood"),
  questionState_Twisted_Soulmates: path.join(
    __dirname,
    ".test_storage_twisted_soulmates"
  ),
  questionState_Out_of_Pocket: path.join(
    __dirname,
    ".test_storage_out_of_pocket"
  ),
  questionState_Mortal_Combat: path.join(
    __dirname,
    ".test_storage_mortal_combat"
  ),
};

// Clean up any existing test files
Object.values(simulatedStorage).forEach((filePath) => {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
});

// Simulate question usage for "Get Started" mode
console.log('📖 Session 1: Playing "Get Started" mode');
const getStartedUsed = [1, 5, 12, 23, 34, 45, 56, 67, 78, 89]; // 10 questions used
fs.writeFileSync(
  simulatedStorage["questionState_Get_Started"],
  JSON.stringify(getStartedUsed)
);
console.log(
  `   ✅ Used ${getStartedUsed.length} questions: [${getStartedUsed.join(
    ", "
  )}]`
);
console.log("   💾 Saved to AsyncStorage");
console.log("   📱 User closes app\n");

// Simulate app restart
console.log("🔄 App Restart: User opens app again");
const loadedGetStarted = JSON.parse(
  fs.readFileSync(simulatedStorage["questionState_Get_Started"], "utf8")
);
console.log(
  `   📖 Loaded ${
    loadedGetStarted.length
  } previously used questions: [${loadedGetStarted.join(", ")}]`
);
console.log("   ✅ Questions will not repeat until ALL 139 are used\n");

// Simulate using more questions
console.log('📖 Session 2: Continue playing "Get Started"');
const moreQuestions = [2, 7, 15, 28, 41]; // 5 more questions
const allUsedGetStarted = [...getStartedUsed, ...moreQuestions];
fs.writeFileSync(
  simulatedStorage["questionState_Get_Started"],
  JSON.stringify(allUsedGetStarted)
);
console.log(
  `   ✅ Used ${moreQuestions.length} more questions: [${moreQuestions.join(
    ", "
  )}]`
);
console.log(
  `   📊 Total used in "Get Started": ${allUsedGetStarted.length}/139`
);
console.log("   💾 Updated AsyncStorage\n");

// Simulate switching to different game mode
console.log('🎮 Switch to "Bad Blood" mode');
const badBloodUsed = [3, 8, 19, 27, 35, 48]; // 6 questions used in Bad Blood
fs.writeFileSync(
  simulatedStorage["questionState_Bad_Blood"],
  JSON.stringify(badBloodUsed)
);
console.log(
  `   ✅ Used ${
    badBloodUsed.length
  } questions in "Bad Blood": [${badBloodUsed.join(", ")}]`
);
console.log(
  `   📊 "Get Started" tracking: ${allUsedGetStarted.length}/139 (preserved separately)`
);
console.log(
  `   📊 "Bad Blood" tracking: ${badBloodUsed.length}/130 (independent tracking)`
);
console.log("   💾 Separate storage for each game mode\n");

// Simulate app restart again
console.log("🔄 Another App Restart");
const reloadedGetStarted = JSON.parse(
  fs.readFileSync(simulatedStorage["questionState_Get_Started"], "utf8")
);
const reloadedBadBlood = JSON.parse(
  fs.readFileSync(simulatedStorage["questionState_Bad_Blood"], "utf8")
);
console.log(
  `   📖 "Get Started" progress: ${reloadedGetStarted.length}/139 questions used`
);
console.log(
  `   📖 "Bad Blood" progress: ${reloadedBadBlood.length}/130 questions used`
);
console.log("   ✅ Both game modes maintain separate tracking\n");

// Simulate completing all questions in a mode (reset scenario)
console.log('🏁 Simulate completing ALL "Mortal Combat" questions');
const allMortalCombatIds = Array.from({ length: 94 }, (_, i) => i + 1); // All 94 questions
fs.writeFileSync(
  simulatedStorage["questionState_Mortal_Combat"],
  JSON.stringify(allMortalCombatIds)
);
console.log(
  `   ✅ Used all ${allMortalCombatIds.length} questions in "Mortal Combat"`
);
console.log("   🔄 AUTO-RESET triggered");
fs.unlinkSync(simulatedStorage["questionState_Mortal_Combat"]); // Simulate reset clearing storage
console.log('   💾 Cleared AsyncStorage for "Mortal Combat"');
console.log("   ✨ All 94 questions now available again\n");

console.log("📋 STORAGE STATE SUMMARY");
console.log("========================");
console.log("Current AsyncStorage contents:");

Object.entries(simulatedStorage).forEach(([key, filePath]) => {
  if (fs.existsSync(filePath)) {
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const modeName = key.replace("questionState_", "").replace(/_/g, " ");
    console.log(
      `   📁 ${modeName}: ${data.length} questions used [${data
        .slice(0, 5)
        .join(", ")}${data.length > 5 ? "..." : ""}]`
    );
  } else {
    const modeName = key.replace("questionState_", "").replace(/_/g, " ");
    console.log(`   📁 ${modeName}: Fresh start (no used questions)`);
  }
});

console.log("\n🎯 KEY BENEFITS");
console.log("===============");
console.log("✅ Questions never repeat until ALL are exhausted");
console.log("✅ Progress persists across app restarts");
console.log("✅ Each game mode tracks separately");
console.log("✅ Automatic reset when all questions used");
console.log("✅ No database needed - uses AsyncStorage");
console.log("✅ Works offline");

// Clean up test files
Object.values(simulatedStorage).forEach((filePath) => {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
});

console.log(
  "\n💡 In the real app, this happens automatically in the background!"
);
