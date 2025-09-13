/**
 * Test Runner for QuestionManager
 * Run this script to verify question repetition logic and system integrity
 */

import QuestionManagerTester from './TestQuestionManager';

async function runTests() {
  const tester = new QuestionManagerTester();
  
  console.log('🎯 FIESTO QUESTION MANAGER TEST SUITE');
  console.log('====================================');
  console.log('This script tests that:');
  console.log('• No questions repeat until ALL are exhausted');
  console.log('• Each game mode works correctly');
  console.log('• Reset logic functions properly');
  console.log('• Mode distribution is balanced');
  console.log('• Player placeholders work correctly\n');
  
  try {
    // Run full comprehensive test
    await tester.runFullTestSuite();
    
    console.log('\n🎯 Additional Test: Single Player Game');
    await tester.quickTest('Get Started', 1);
    
    console.log('\n🎯 Additional Test: Large Group Game');
    await tester.quickTest('Bad Blood', 5);
    
  } catch (error) {
    console.error('❌ Test execution failed:', error);
  }
}

// Export for use in other files
export { runTests };

// If running directly (not imported), execute tests
if (require.main === module) {
  runTests();
}