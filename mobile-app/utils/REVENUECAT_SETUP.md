# RevenueCat Setup Guide

## Overview
This project now uses RevenueCat (react-native-purchases) instead of react-native-iap for subscription management. The new `PurchasesService` provides the same interface as the old `IAPService` but leverages RevenueCat's powerful backend.

## 🧪 Sandbox Testing Behavior

**Important**: Sandbox subscriptions have accelerated timelines for testing:

- **Weekly subscriptions**: Renew every 3 minutes
- **Monthly subscriptions**: Renew every 5 minutes  
- **Yearly subscriptions**: Renew every 1 hour
- **Auto-expiration**: Sandbox subscriptions automatically expire after 6 renewals OR 24 hours (whichever comes first)

This is **normal behavior** and designed for testing. Production subscriptions follow real-time schedules.

### 🔧 Testing Tools

In development mode, you'll see two testing buttons on the home screen:

1. **🔓 Clear Subscription** - Removes local subscription status for testing the paywall
2. **⚙️ Manage Sub** - Shows how users manage subscriptions in production

These buttons are only visible in development (`__DEV__`) and won't appear in production builds.

## Setup Steps

### 1. RevenueCat Dashboard Setup
1. Create an account at [RevenueCat](https://app.revenuecat.com/)
2. Create a new project
3. Add your iOS and Android apps
4. Configure your products/offerings
5. Get your API keys from the dashboard

### 2. Environment Variables
Add these environment variables to your `.env` file:

```env
EXPO_PUBLIC_REVENUECAT_IOS_API_KEY=your_ios_api_key_here
EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY=your_android_api_key_here
```

### 3. Product Configuration
Update the `SUBSCRIPTION_SKUS` in `PurchasesService.ts` to match your RevenueCat product identifiers:

```typescript
export const SUBSCRIPTION_SKUS = {
  WEEKLY: 'your_weekly_product_id',
  MONTHLY: 'your_monthly_product_id', 
  YEARLY: 'your_yearly_product_id',
};
```

### 4. Integration
The `PurchasesService` maintains the same interface as `IAPService`, so you can swap them by:

1. Import `PurchasesService` instead of `IAPService`
2. Update the singleton instance call
3. All method calls remain the same

Example:
```typescript
// Old
import IAPService from '../utils/IAPService';
const iapService = IAPService.getInstance();

// New  
import PurchasesService from '../utils/PurchasesService';
const purchasesService = PurchasesService.getInstance();
```

## Key Features

### Maintained Interface
- `initialize()` - Initialize RevenueCat
- `getAvailableSubscriptions()` - Get available products/offerings
- `purchaseSubscription(sku)` - Purchase a subscription
- `getSubscriptionStatus()` - Check subscription status
- `restorePurchases()` - Restore purchases
- `disconnect()` - Clean up

### Additional RevenueCat Features
- `setUserAttributes(attributes)` - Set user attributes for analytics
- `loginUser(userId)` - Associate purchases with a user ID
- `logoutUser()` - Clear user association

## Benefits of RevenueCat

1. **Server-side receipt validation** - More secure than client-side validation
2. **Cross-platform user tracking** - Track users across iOS and Android
3. **Advanced analytics** - Built-in subscription analytics and cohort analysis
4. **A/B testing** - Test different pricing strategies
5. **Webhook support** - Real-time notifications for subscription events
6. **Customer support tools** - Easy refund and subscription management

## Testing

1. Test on physical devices (RevenueCat works with sandbox environments)
2. Check the RevenueCat dashboard for real-time purchase events
3. Verify webhook delivery (if configured)

## Current Status

- ✅ PurchasesService created with full interface compatibility
- ✅ Environment variable configuration ready
- ⏸️ **Not implemented in paywalls yet** (as requested)
- ⏸️ API keys need to be configured
- ⏸️ Products need to be set up in RevenueCat dashboard

The paywalls currently use hardcoded access and bypass all payment logic.