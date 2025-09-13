# Fiesto Question Management System - Logic Explained

## 🎯 Overview

The Fiesto question system ensures that **no questions repeat until ALL eligible questions are exhausted** for each game mode. Here's exactly how it works:

## 📊 Question Statistics (Current)

| Game Mode | Total Questions | Dare | Confess | Wildcard | Multi-Player | Single-Player |
|-----------|----------------|------|---------|----------|--------------|---------------|
| Get Started | 139 | 45 | 46 | 48 | 22 | 117 |
| Bad Blood | 130 | 43 | 43 | 44 | 37 | 93 |
| Twisted Soulmates | 145 | 49 | 49 | 47 | 55 | 90 |
| Out of Pocket | 143 | 47 | 48 | 48 | 9 | 134 |
| Mortal Combat | 94 | 27 | 27 | 40 | 0 | 94 |

## 🔄 Question Generation Logic

### 1. **Initialization Process**
```typescript
// When a game starts:
await manager.initialize(playerNames, gameMode);
```
- Loads the appropriate question set (e.g., Get Started has 139 questions)
- **Loads persisted question state from AsyncStorage** (remembers what was shown before)
- If no saved state, all questions start with `shown: false`
- Resets player cycling index and mode distribution counters

### 2. **Question Selection Algorithm**
```typescript
// For each question request:
await getNextQuestion() {
  1. Check if reset needed (all eligible questions exhausted)
  2. Filter available questions (not shown + suitable for player count)
  3. Apply consecutive mode prevention (max 2 same mode in a row)
  4. Prioritize underused modes for balance
  5. Randomly select from valid candidates
  6. Mark selected question as shown
  7. **Save updated state to AsyncStorage** (persists across app restarts)
  8. Replace [PLAYER] placeholders with actual names
}
```

### 3. **Reset Logic (Key Anti-Repetition Feature)**
```typescript
await resetIfNeeded() {
  // If ALL eligible questions have been shown
  if (shownEligibleQuestions >= totalAvailableQuestions) {
    // Reset ALL shown flags to false
    this.currentQuestionSet.forEach(q => q.shown = false);
    // **Clear persisted storage** (fresh start for next cycle)
    await this.clearQuestionState();
  }
}
```

**This means:**
- For 2 players in "Get Started": All 139 questions must be used before ANY repeat
- For 1 player in "Get Started": All 117 single-player questions must be used before ANY repeat  
- For 5 players in "Bad Blood": All 130 questions must be used before ANY repeat
- **Questions remain "used" even if you close and reopen the app!**

### 4. **Persistent Cross-Session Tracking** 🔒
```typescript
// Storage keys are unique per game mode:
"questionState_Get_Started" → [1, 5, 12, 23, ...] // IDs of shown questions
"questionState_Bad_Blood" → [3, 8, 15, 42, ...]
"questionState_Twisted_Soulmates" → [...]
```

**How it works:**
- Each game mode tracks its own question usage separately
- When you mark a question as "shown", it's saved to AsyncStorage immediately
- When you start the app again, it loads the saved state for that game mode
- Question tracking persists indefinitely until all questions are exhausted and reset
- Switching between game modes maintains separate tracking for each

**Examples:**
- Play "Get Started" → Close app → Reopen → Continue "Get Started" (remembers progress)
- Play "Get Started" → Switch to "Bad Blood" → Back to "Get Started" (separate tracking)
- Complete all "Get Started" questions → Auto-reset → Fresh questions available again

### 5. **Player Count Filtering**
```typescript
// Single player games automatically exclude questions like:
"[PLAYER], tell [PLAYER] their biggest red flag or take 2 strikes."
// Because they have multiple [PLAYER] placeholders
```

### 6. **Mode Distribution Balance**
- Tracks how many dare/confess/wildcard questions have been used
- Prioritizes underused modes to maintain roughly equal distribution
- Prevents more than 2 consecutive questions of the same mode

### 7. **Player Name Cycling**
- Sequentially cycles through player names for [PLAYER] replacement
- For questions with multiple [PLAYER], tries to use different players
- Ensures fair distribution of spotlight across all players

## 🧪 Testing The System

### Run Comprehensive Tests
```bash
# Full test suite (requires TypeScript)
npm run test-questions

# Simple validation test
node testQuestions.js
```

### What The Tests Verify
1. **No Premature Repetition**: Questions don't repeat until ALL eligible questions are exhausted
2. **Complete Cycles**: System can cycle through all questions multiple times
3. **Mode Balance**: Dare/Confess/Wildcard distribution stays roughly equal
4. **Player Filtering**: Single player games get appropriate questions
5. **Consecutive Prevention**: No more than 2 consecutive questions of same mode
6. **Placeholder Replacement**: All [PLAYER] tags are properly replaced

## 📈 Example Game Flow

### Scenario: 2 Players, "Get Started" Mode (139 total questions)

```
Game Start:
├── Question 1: Random from 139 available questions → Mark as shown
├── Question 2: Random from 138 available questions → Mark as shown
├── Question 3: Random from 137 available questions → Mark as shown
├── ...
├── Question 139: Last available question → Mark as shown
├── Question 140: AUTO-RESET! All questions now available again
├── Question 141: Random from 139 available questions (fresh cycle)
└── Continue indefinitely...
```

### Scenario: 1 Player, "Get Started" Mode (117 eligible questions)

```
Game Start:
├── Automatically filters out 22 multi-player questions
├── Question 1: Random from 117 eligible questions → Mark as shown
├── Question 2: Random from 116 eligible questions → Mark as shown
├── ...
├── Question 117: Last eligible question → Mark as shown
├── Question 118: AUTO-RESET! All 117 eligible questions available again
└── Continue indefinitely...
```

## ✅ Guarantees

1. **Zero Repetition Within Cycles**: No question repeats until ALL eligible questions are used
2. **Cross-Session Persistence**: Question tracking survives app restarts and device reboots
3. **Infinite Gameplay**: After exhausting all questions, system resets for continued play
4. **Fair Distribution**: Equal representation of dare/confess/wildcard modes
5. **Player Appropriate**: Single player games only get suitable questions
6. **Balanced Attention**: Player names are cycled fairly for [PLAYER] replacements
7. **Game Mode Isolation**: Each game mode tracks questions independently

## 🔧 Manual Testing Commands

```typescript
// In your code, you can test manually:
const manager = QuestionManager.getInstance();
await manager.initialize(['Alice', 'Bob'], 'Get Started');

// Generate 200 questions and check for early repeats
const questions = await manager.generateGameQuestions(200);
const questionIds = questions.map(q => q.id);
const uniqueIds = new Set(questionIds);

console.log(`Generated: ${questions.length}`);
console.log(`Unique: ${uniqueIds.size}`);
// Should see roughly 139 unique questions in first cycle

// Clear all saved question states (testing purposes)
await manager.resetAll();
```

## 🚨 Important Notes

- **No question repeats until ALL eligible questions are exhausted**
- **Question tracking persists across app restarts** - users never lose progress
- Reset happens automatically and transparently
- Mode distribution is balanced across the entire game session  
- Player count affects which questions are eligible
- Each game mode maintains its own independent question tracking
- System is designed for infinite gameplay with fair question rotation

This system ensures that players get maximum variety and no one feels like they're seeing the same questions too soon, even across multiple app sessions!