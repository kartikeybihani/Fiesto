# Question Management System

This document describes the comprehensive question tracking and management system implemented for Fiesto.

## Overview

The new question management system ensures:
- ✅ **No question repeats** until all 75 questions are used
- ✅ **Automatic reset** when all questions are exhausted
- ✅ **Persistence** across app sessions using AsyncStorage
- ✅ **Player name substitution** for `[PLAYER]` placeholders
- ✅ **Game mode constraints** - max 2 consecutive questions of same mode
- ✅ **Cross-game compatibility** - works for both regular and team games

## Key Files

### Core Implementation
- `utils/QuestionManager.ts` - Main question management logic
- `utils/TestQuestionManager.ts` - Testing utility

### Updated Game Files
- `app/game.tsx` - Regular game using QuestionManager
- `app/teamgame.tsx` - Team game using QuestionManager

## QuestionManager Features

### 1. Question Tracking
```typescript
// Tracks which questions have been used
private usedQuestionIds: number[] = [];

// Automatically resets when all 75 questions are used
private async resetIfNeeded(): Promise<void>
```

### 2. Player Name Substitution
```typescript
// Replaces [PLAYER] with random player names
private replacePlayerPlaceholder(questionText: string): string
```

### 3. Game Mode Constraints
```typescript
// Prevents more than 2 consecutive questions of same mode
private wouldViolateConsecutiveRule(mode: string): boolean
```

### 4. Persistence
```typescript
// Saves state to AsyncStorage
await AsyncStorage.setItem('usedQuestionIds', JSON.stringify(this.usedQuestionIds));
await AsyncStorage.setItem('questionHistory', JSON.stringify(this.questionHistory));
```

## Usage

### Initialize QuestionManager
```typescript
const questionManager = QuestionManager.getInstance();
await questionManager.initialize(playerNames);
```

### Get Single Question
```typescript
const question = await questionManager.getNextQuestion();
// Returns: { id, question, mode, originalQuestion }
```

### Generate Batch of Questions
```typescript
const questions = await questionManager.generateGameQuestions(20);
```

### Get Statistics
```typescript
const stats = questionManager.getStats();
// Returns: { used: number, total: number, available: number }
```

## Data Flow

1. **Game Start**: QuestionManager loads saved state from AsyncStorage
2. **Question Request**: System checks available questions and mode constraints
3. **Player Substitution**: `[PLAYER]` replaced with random player names
4. **Question Delivery**: Processed question returned to game
5. **State Update**: Used questions tracked and saved to AsyncStorage
6. **Auto Reset**: When all 75 questions used, system resets automatically

## Question Structure

### Input (from constants/questions.ts)
```typescript
{
  id: 1,
  question: "[PLAYER], kiss someone on the lips for 5 seconds...",
  category: "Dare",
  tags: ["dare"]
}
```

### Output (ProcessedQuestion)
```typescript
{
  id: 1,
  question: "Alice, kiss someone on the lips for 5 seconds...", // [PLAYER] replaced
  mode: "dare",
  originalQuestion: "[PLAYER], kiss someone on the lips for 5 seconds..."
}
```

## Game Mode Logic

The system ensures no more than 2 consecutive questions of the same mode:

```
✅ Valid: DARE → CONFESS → WILD_CARD → DARE → DARE → CONFESS
❌ Invalid: DARE → DARE → DARE (3 consecutive)
```

## Storage Keys

- `usedQuestionIds` - Array of question IDs that have been used
- `questionHistory` - Recent questions for consecutive mode checking
- `playerNames` - Player names for substitution (existing)

## Testing

Run the test utility to verify functionality:

```typescript
import testQuestionManager from './utils/TestQuestionManager';
await testQuestionManager();
```

## Benefits

1. **Enhanced User Experience**: No repetitive questions
2. **Long-term Engagement**: 75 unique questions before any repeats
3. **Personalization**: Questions include actual player names
4. **Balanced Gameplay**: Prevents mode clustering
5. **Persistent Progress**: Continues tracking across app sessions
6. **Scalable Design**: Easy to add more questions or modify constraints

## Future Enhancements

- Add difficulty levels or question filtering
- Implement question favorites/blacklist
- Add custom question import functionality
- Create question analytics and usage statistics
- Support for multiple question sets/themes 