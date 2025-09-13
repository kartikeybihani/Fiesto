# RevenueCat Configuration Fix Guide

## 🚨 URGENT: Product ID Mismatch Found!

**Your Android products are configured correctly in RevenueCat, but your code is looking for the wrong product IDs!**

**iOS Products (Working):** `premium_weekly`, `premium_monthly`, `premium_yearly`
**Android Products (Not Working):** `weekly:weekly-subscription`, `monthly:monthly-subscription`, `yearly:yearly-subscription`

## Current Issues
Based on the error logs, you're experiencing:
1. **Invalid API Key Error** for Android
2. **Configuration Error** - No products registered in RevenueCat dashboard
3. **Bundle ID mismatch** potential issue

## Step-by-Step Fix

### 1. Verify RevenueCat Dashboard Configuration

#### Android App Setup:
1. Go to [RevenueCat Dashboard](https://app.revenuecat.com/)
2. Navigate to your project
3. Go to **Apps** → **Android**
4. Verify the **Bundle ID** matches: `com.zerotoonehacks.fiesto`
5. Copy the correct **API Key** (should start with `goog_`)

#### iOS App Setup:
1. In the same project, go to **Apps** → **iOS**
2. Verify the **Bundle ID** (you'll need to check your iOS configuration)
3. Copy the correct **API Key** (should start with `appl_`)

### 2. Update Environment Variables

Replace your current API keys in `.env` with the correct ones from the dashboard:

```env
EXPO_PUBLIC_REVENUECAT_IOS_API_KEY=your_correct_ios_api_key
EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY=your_correct_android_api_key
```

### 3. Configure Products in RevenueCat

#### Create Products:
1. Go to **Products** in RevenueCat dashboard
2. Click **Add Product**
3. Create these products with the exact identifiers:

**For iOS:**
```
Product ID: premium_weekly
Product ID: premium_monthly  
Product ID: premium_yearly
```

**For Android:**
```
Product ID: weekly:weekly-subscription
Product ID: monthly:monthly-subscription
Product ID: yearly:yearly-subscription
```

**Note:** Your Android products are already configured correctly in the dashboard. The issue is that your code needs to be updated to use the correct Android product IDs.

#### Configure Offerings:
1. Go to **Offerings** in RevenueCat dashboard
2. Create a new offering or edit existing
3. Set it as **Current Offering**
4. Add your products to the offering

### 4. Verify App Configuration

#### Android:
- Package name: `com.zerotoonehacks.fiesto` ✅ (confirmed)
- API Key: Update with correct one from dashboard

#### iOS:
- Bundle ID: Check your iOS configuration
- API Key: Update with correct one from dashboard

### 5. Test Configuration

Run the test script to verify your setup:
```bash
node utils/testRevenueCatConfig.js
```

### 6. Development Testing

**Important**: RevenueCat requires testing on physical devices, not simulators.

1. Build and install the development build on your Android device
2. Check the logs for successful initialization
3. Test subscription flow

## Common Issues & Solutions

### "Invalid API Key" Error
- Verify API key is copied correctly from dashboard
- Ensure no extra spaces or characters
- Check that the API key matches the correct platform (iOS/Android)

### "No products registered" Error
- Create products in RevenueCat dashboard
- Add products to an offering
- Set an offering as "Current"

### "Configuration Error"
- Verify bundle ID matches between app and RevenueCat
- Check that products are properly configured
- Ensure offerings are set up correctly

## Debug Commands

### Check current configuration:
```bash
node utils/testRevenueCatConfig.js
```

### View detailed logs:
```bash
npx expo start --clear
```

### Test on device:
1. Install development build on physical device
2. Check console logs for RevenueCat initialization
3. Look for successful API key validation

## RevenueCat Dashboard Links

- [Dashboard](https://app.revenuecat.com/)
- [Documentation](https://docs.revenuecat.com/)
- [Product Setup Guide](https://docs.revenuecat.com/docs/entitlements)
- [Offerings Setup Guide](https://docs.revenuecat.com/docs/offerings)

## Next Steps

1. Update API keys in `.env` file
2. Configure products in RevenueCat dashboard
3. Set up offerings
4. Test on physical device
5. Verify subscription flow works

## Support

If issues persist:
1. Check RevenueCat dashboard for detailed error logs
2. Verify all configuration steps above
3. Test with a fresh development build
4. Contact RevenueCat support if needed
