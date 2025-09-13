import PurchasesService from './PurchasesService';
import { formatIntroPeriod } from './formatUtils';

export async function testPromotionalOffers() {
  console.log('=== Testing Promotional Offers ===');
  
  try {
    const purchasesService = PurchasesService.getInstance();
    
    // Initialize RevenueCat
    console.log('1. Initializing RevenueCat...');
    const initialized = await purchasesService.initialize();
    console.log('Initialization result:', initialized);
    
    if (!initialized) {
      console.error('Failed to initialize RevenueCat');
      return;
    }
    
    // Get available subscriptions
    console.log('\n2. Getting available subscriptions...');
    const subscriptions = await purchasesService.getAvailableSubscriptions();
    console.log('Available subscriptions:', subscriptions.length);
    
    // Check each subscription for intro pricing
    subscriptions.forEach((sub, index) => {
      console.log(`\nSubscription ${index + 1}:`);
      console.log('- Identifier:', sub.product.identifier);
      console.log('- Title:', sub.product.title);
      console.log('- Price:', sub.product.priceString);
      console.log('- Has Intro Price:', !!sub.product.introPrice);
      
      if (sub.product.introPrice) {
        console.log('- Intro Price Details:', {
          price: sub.product.introPrice.price,
          priceString: sub.product.introPrice.priceString,
          period: sub.product.introPrice.period,
          formattedPeriod: formatIntroPeriod(sub.product.introPrice.period),
          cycles: sub.product.introPrice.cycles,
        });
      }
    });
    
    // Check for weekly subscription specifically
    const weeklySubscription = subscriptions.find(sub => 
      sub.product.identifier.toLowerCase().includes('weekly')
    );
    
    if (weeklySubscription) {
      console.log('\n3. Weekly subscription found:');
      console.log('- Product ID:', weeklySubscription.product.identifier);
      console.log('- Has Intro Price:', !!weeklySubscription.product.introPrice);
      
      if (weeklySubscription.product.introPrice) {
        console.log('- Intro Price:', {
          ...weeklySubscription.product.introPrice,
          formattedPeriod: formatIntroPeriod(weeklySubscription.product.introPrice.period)
        });
      }
      
      // Check promotional offers
      console.log('\n4. Checking promotional offers...');
      const promotionalOffers = await purchasesService.getPromotionalOffers(weeklySubscription.product.identifier);
      console.log('Promotional offers found:', promotionalOffers.length);
      
      // Check eligibility
      console.log('\n5. Checking eligibility...');
      const isEligible = await purchasesService.checkPromotionalOfferEligibility(weeklySubscription.product.identifier);
      console.log('Is eligible for promotional offers:', isEligible);
      
    } else {
      console.log('\n3. No weekly subscription found');
    }
    
  } catch (error) {
    console.error('Error testing promotional offers:', error);
  }
}

// Export for use in other files
export default testPromotionalOffers; 