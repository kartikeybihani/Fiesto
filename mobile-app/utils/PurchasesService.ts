import AsyncStorage from '@react-native-async-storage/async-storage';
import Purchases, {
  PurchasesOfferings,
  PurchasesPackage,
  CustomerInfo,
  MakePurchaseResult,
  PurchasesError,
  LOG_LEVEL,
} from 'react-native-purchases';
import { Platform, Alert } from 'react-native';
import { formatIntroPeriod } from './formatUtils';

// Define your subscription product IDs (these should match your RevenueCat configuration)
export const SUBSCRIPTION_SKUS = {
  WEEKLY: 'premium_weekly', // iOS
  MONTHLY: 'premium_monthly', // iOS
  YEARLY: 'premium_yearly', // iOS
};

// Helper function to get platform-specific product IDs
export const getProductId = (type: 'WEEKLY' | 'MONTHLY' | 'YEARLY'): string => {
  if (Platform.OS === 'ios') {
    return SUBSCRIPTION_SKUS[type];
  } else {
    // Android product IDs from your RevenueCat dashboard
    switch (type) {
      case 'WEEKLY':
        return 'weekly:weekly-subscription';
      case 'MONTHLY':
        return 'monthly:monthly-subscription';
      case 'YEARLY':
        return 'yearly:yearly-subscription';
      default:
        return SUBSCRIPTION_SKUS[type];
    }
  }
};

export interface SubscriptionStatus {
  isActive: boolean;
  expirationDate?: Date;
  productId?: string;
  originalTransactionId?: string;
}

// RevenueCat Package interface for compatibility
export interface RevenueCatSubscription {
  identifier: string;
  packageType: string;
  product: {
    identifier: string;
    description: string;
    title: string;
    price: number;
    priceString: string;
    currencyCode: string;
    introPrice?: {
      price: number;
      priceString: string;
      period: string;
      cycles: number;
    };
  };
  offeringIdentifier: string;
}

class PurchasesService {
  private static instance: PurchasesService;
  private isInitialized = false;
  private isDevOverrideActive = false;

  static getInstance(): PurchasesService {
    if (!PurchasesService.instance) {
      PurchasesService.instance = new PurchasesService();
    }
    return PurchasesService.instance;
  }

  async initialize(): Promise<boolean> {
    try {
      if (this.isInitialized) return true;
      
      // Configure Purchases with platform-specific RevenueCat API key
      let apiKey: string;
      
      if (Platform.OS === 'ios') {
        apiKey = process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY || '';
        
        if (!apiKey || apiKey.includes('your_') || apiKey.includes('api_key_here')) {
          console.error('RevenueCat iOS API key not configured. Please add EXPO_PUBLIC_REVENUECAT_IOS_API_KEY to your .env file');
          return false;
        }
      } else if (Platform.OS === 'android') {
        apiKey = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY || '';
        
        if (!apiKey || apiKey.includes('your_') || apiKey.includes('api_key_here')) {
          console.error('RevenueCat Android API key not configured. Please add EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY to your .env file');
          return false;
        }
      } else {
        console.error('Unsupported platform for RevenueCat');
        return false;
      }

      // Log API key for debugging (only first few characters for security)
      if (__DEV__) {
        console.log(`RevenueCat API Key (${Platform.OS}): ${apiKey.substring(0, 10)}...`);
      }

      // Configure Purchases
      await Purchases.configure({ apiKey });
      
      // Set log level for debugging in development
      if (__DEV__) {
        Purchases.setLogLevel(LOG_LEVEL.DEBUG);
      } else {
        Purchases.setLogLevel(LOG_LEVEL.ERROR);
      }

      this.isInitialized = true;
      console.log(`RevenueCat initialized successfully for ${Platform.OS}`);
      return true;
    } catch (error: any) {
      console.error('Failed to initialize RevenueCat:', error);
      return false;
    }
  }

  async getAvailableSubscriptions(): Promise<RevenueCatSubscription[]> {
    try {
      if (!this.isInitialized) {
        console.warn('PurchasesService not initialized. Call initialize() first.');
        return [];
      }

      // Get current offerings from RevenueCat
      const offerings: PurchasesOfferings = await Purchases.getOfferings();
      
      if (!offerings.current) {
        console.warn('No current offerings available in RevenueCat. Check your dashboard configuration.');
        return [];
      }

      if (__DEV__) {
        console.log('RevenueCat offerings found:', {
          current: offerings.current?.identifier,
          available: offerings.current?.availablePackages?.length || 0,
          all: Object.keys(offerings.all || {})
        });
      }

      // Convert RevenueCat packages to our subscription format
      const subscriptions: RevenueCatSubscription[] = [];
      
      // Get packages from the current offering
      const packages = offerings.current.availablePackages;
      
      packages.forEach((pkg: PurchasesPackage) => {
        // Debug logging for intro pricing
        if (__DEV__ && pkg.product.identifier.includes('weekly') && pkg.product.introPrice) {
          console.log('Weekly subscription intro price detected:', {
            identifier: pkg.product.identifier,
            introPriceString: pkg.product.introPrice.priceString,
            introPeriod: pkg.product.introPrice.period,
            formattedPeriod: formatIntroPeriod(pkg.product.introPrice.period),
            introCycles: pkg.product.introPrice.cycles,
          });
        }

        // Debug logging for all products
        if (__DEV__) {
          console.log(`Product ${pkg.product.identifier}:`, {
            title: pkg.product.title,
            price: pkg.product.priceString,
            hasIntroPrice: !!pkg.product.introPrice,
            introPrice: pkg.product.introPrice ? {
              price: pkg.product.introPrice.price,
              priceString: pkg.product.introPrice.priceString,
              period: pkg.product.introPrice.period,
              formattedPeriod: formatIntroPeriod(pkg.product.introPrice.period),
              cycles: pkg.product.introPrice.cycles,
            } : null,
          });
        }

        subscriptions.push({
          identifier: pkg.identifier,
          packageType: pkg.packageType,
          product: {
            identifier: pkg.product.identifier,
            description: pkg.product.description,
            title: pkg.product.title,
            price: pkg.product.price,
            priceString: pkg.product.priceString,
            currencyCode: pkg.product.currencyCode,
            introPrice: pkg.product.introPrice ? {
              price: pkg.product.introPrice.price,
              priceString: pkg.product.introPrice.priceString,
              period: pkg.product.introPrice.period,
              cycles: pkg.product.introPrice.cycles,
            } : undefined,
          },
          offeringIdentifier: offerings.current?.identifier || '',
        });
      });

      return subscriptions;
    } catch (error: any) {
      console.error('Error getting subscriptions:', error);
      
      // Provide more specific error information for debugging
      if (error?.code === 'ConfigurationError') {
        console.error('RevenueCat Configuration Error: Check your dashboard for product setup');
      } else if (error?.code === 'InvalidCredentialsError') {
        console.error('RevenueCat Invalid Credentials: Check your API keys');
      }
      
      return [];
    }
  }

  async purchaseSubscription(sku: string): Promise<void> {
    try {
      if (!this.isInitialized) {
        throw new Error('Purchases service not initialized. Make sure to test on a physical device.');
      }

      // Get current offerings to find the package
      const offerings: PurchasesOfferings = await Purchases.getOfferings();
      
      if (!offerings.current) {
        throw new Error('No offerings available');
      }

      // Find the package that matches the SKU
      const targetPackage = offerings.current.availablePackages.find(
        (pkg: PurchasesPackage) => pkg.product.identifier === sku
      );

      if (!targetPackage) {
        throw new Error(`Package not found for SKU: ${sku}`);
      }

      // Make the purchase
      const purchaseResult: MakePurchaseResult = await Purchases.purchasePackage(targetPackage);
      
      // Handle successful purchase
      if (purchaseResult.customerInfo.entitlements.active) {
        await this.saveSubscriptionStatus(purchaseResult);
        Alert.alert('Success!', 'Your subscription has been activated.');
      } else {
        throw new Error('Purchase completed but no active entitlements found');
      }

    } catch (error: any) {
      if (error.userCancelled) {
        // Re-throw the cancellation error so calling code can handle it
        throw error;
      }
      
      const errorMessage = error.message || 'An error occurred during purchase.';
      Alert.alert('Purchase Error', errorMessage);
      throw error;
    }
  }

  private async saveSubscriptionStatus(purchaseResult: MakePurchaseResult): Promise<void> {
    try {
      const customerInfo = purchaseResult.customerInfo;
      const activeEntitlements = customerInfo.entitlements.active;
      
      // Assume first active entitlement (you might want to check for specific entitlement)
      const entitlementId = Object.keys(activeEntitlements)[0];
      const entitlement = activeEntitlements[entitlementId];

      if (entitlement) {
        const subscriptionStatus: SubscriptionStatus = {
          isActive: true,
          productId: entitlement.productIdentifier,
          originalTransactionId: customerInfo.originalAppUserId,
          expirationDate: entitlement.expirationDate ? new Date(entitlement.expirationDate) : undefined,
        };

        await AsyncStorage.setItem('subscriptionStatus', JSON.stringify(subscriptionStatus));
      }
    } catch (error) {
      console.error('Error saving subscription status:', error);
    }
  }

  async getSubscriptionStatus(): Promise<SubscriptionStatus> {
    try {
      // In development, if override is active, only use local storage
      if (__DEV__ && this.isDevOverrideActive) {
        const storedStatus = await AsyncStorage.getItem('subscriptionStatus');
        if (storedStatus) {
          return JSON.parse(storedStatus);
        }
        return { isActive: false };
      }

      if (!this.isInitialized) {
        // Fallback to stored status if service not initialized
        const storedStatus = await AsyncStorage.getItem('subscriptionStatus');
        if (storedStatus) {
          return JSON.parse(storedStatus);
        }
        return { isActive: false };
      }

      // Get fresh customer info from RevenueCat
      const customerInfo: CustomerInfo = await Purchases.getCustomerInfo();
      const activeEntitlements = customerInfo.entitlements.active;
      
      if (Object.keys(activeEntitlements).length > 0) {
        // User has active entitlements
        const entitlementId = Object.keys(activeEntitlements)[0];
        const entitlement = activeEntitlements[entitlementId];
        
        const subscriptionStatus: SubscriptionStatus = {
          isActive: true,
          productId: entitlement.productIdentifier,
          originalTransactionId: customerInfo.originalAppUserId,
          expirationDate: entitlement.expirationDate ? new Date(entitlement.expirationDate) : undefined,
        };

        // Update stored status
        await AsyncStorage.setItem('subscriptionStatus', JSON.stringify(subscriptionStatus));
        return subscriptionStatus;
      } else {
        // No active entitlements
        const subscriptionStatus: SubscriptionStatus = { isActive: false };
        await AsyncStorage.setItem('subscriptionStatus', JSON.stringify(subscriptionStatus));
        return subscriptionStatus;
      }
    } catch (error: any) {
      console.error('Error getting subscription status:', error);
      
      // Fallback to stored status
      try {
        const storedStatus = await AsyncStorage.getItem('subscriptionStatus');
        if (storedStatus) {
          return JSON.parse(storedStatus);
        }
      } catch (storageError) {
        console.error('Error reading stored subscription status:', storageError);
      }
      
      return { isActive: false };
    }
  }

  async restorePurchases(): Promise<boolean> {
    try {
      if (!this.isInitialized) {
        Alert.alert('Service Not Available', 'Purchases service not initialized.');
        return false;
      }
      
      // Restore purchases through RevenueCat
      const customerInfo: CustomerInfo = await Purchases.restorePurchases();
      
      // Check if user has any active entitlements after restore
      const activeEntitlements = customerInfo.entitlements.active;
      
      if (Object.keys(activeEntitlements).length > 0) {
        // Save the restored subscription status
        const entitlementId = Object.keys(activeEntitlements)[0];
        const entitlement = activeEntitlements[entitlementId];
        
        const subscriptionStatus: SubscriptionStatus = {
          isActive: true,
          productId: entitlement.productIdentifier,
          originalTransactionId: customerInfo.originalAppUserId,
          expirationDate: entitlement.expirationDate ? new Date(entitlement.expirationDate) : undefined,
        };

        await AsyncStorage.setItem('subscriptionStatus', JSON.stringify(subscriptionStatus));
        
        Alert.alert('Success', 'Your subscription has been restored!');
        return true;
      } else {
        Alert.alert('No Active Subscription', 'No active subscription found to restore.');
        return false;
      }
    } catch (error: any) {
      Alert.alert('Error', 'Failed to restore purchases.');
      return false;
    }
  }

  async disconnect(): Promise<void> {
    try {
      // RevenueCat doesn't require explicit disconnection like react-native-iap
      // But we can clear any cached data if needed
      this.isInitialized = false;
    } catch (error: any) {
      console.error('Error disconnecting Purchases:', error);
    }
  }

  // Additional RevenueCat specific methods

  async setUserAttributes(attributes: { [key: string]: string | null }): Promise<void> {
    try {
      if (this.isInitialized) {
        await Purchases.setAttributes(attributes);
      }
    } catch (error) {
      console.error('Error setting user attributes:', error);
    }
  }

  async loginUser(userId: string): Promise<void> {
    try {
      if (this.isInitialized) {
        await Purchases.logIn(userId);
      }
    } catch (error) {
      console.error('Error logging in user:', error);
    }
  }

  async logoutUser(): Promise<void> {
    try {
      if (this.isInitialized) {
        await Purchases.logOut();
      }
    } catch (error) {
      console.error('Error logging out user:', error);
    }
  }

  // Promotional Offer Methods
  async getPromotionalOffers(sku: string): Promise<any[]> {
    try {
      if (!this.isInitialized) {
        return [];
      }

      // Get current offerings to find the package
      const offerings: PurchasesOfferings = await Purchases.getOfferings();
      
      if (!offerings.current) {
        return [];
      }

      // Find the package that matches the SKU
      const targetPackage = offerings.current.availablePackages.find(
        (pkg: PurchasesPackage) => pkg.product.identifier === sku
      );

      if (!targetPackage) {
        console.log(`Package not found for SKU: ${sku}`);
        return [];
      }

      // Check if the product has intro pricing (free trial)
      if (targetPackage.product.introPrice) {
        if (__DEV__) {
          console.log(`Intro pricing found for ${sku}:`, {
            priceString: targetPackage.product.introPrice.priceString,
            period: targetPackage.product.introPrice.period,
            formattedPeriod: formatIntroPeriod(targetPackage.product.introPrice.period),
            cycles: targetPackage.product.introPrice.cycles,
            price: targetPackage.product.introPrice.price,
          });
        }
        return [targetPackage.product.introPrice];
      }

      if (__DEV__) {
        console.log(`No intro pricing found for ${sku}`);
      }

      return [];
    } catch (error: any) {
      console.error('Error getting promotional offers:', error);
      return [];
    }
  }

  async checkPromotionalOfferEligibility(sku: string): Promise<boolean> {
    try {
      if (!this.isInitialized) {
        return false;
      }

      // Get customer info to check eligibility
      const customerInfo: CustomerInfo = await Purchases.getCustomerInfo();
      
      if (__DEV__) {
        console.log('Customer info for promotional offer eligibility:', {
          originalAppUserId: customerInfo.originalAppUserId,
          firstSeen: customerInfo.firstSeen,
          latestExpirationDate: customerInfo.latestExpirationDate,
          activeSubscriptions: customerInfo.activeSubscriptions,
        });
      }

      // For promotional offers, the user must have had a previous subscription
      // For intro pricing (free trials), the user must be new
      const hasActiveSubscriptions = customerInfo.activeSubscriptions.length > 0;
      const hasExpiredSubscriptions = customerInfo.allExpirationDates && 
        Object.keys(customerInfo.allExpirationDates).length > 0;

      if (__DEV__) {
        console.log(`Promotional offer eligibility for ${sku}:`, {
          hasActiveSubscriptions,
          hasExpiredSubscriptions,
          isEligibleForIntroPricing: !hasActiveSubscriptions && !hasExpiredSubscriptions,
          isEligibleForPromotionalOffers: hasActiveSubscriptions || hasExpiredSubscriptions,
        });
      }

      return true; // For now, return true to allow testing
    } catch (error: any) {
      console.error('Error checking promotional offer eligibility:', error);
      return false;
    }
  }

  async purchaseWithPromotionalOffer(sku: string, promotionalOffer: any): Promise<void> {
    try {
      if (!this.isInitialized) {
        throw new Error('Purchases service not initialized. Make sure to test on a physical device.');
      }

      // Get current offerings to find the package
      const offerings: PurchasesOfferings = await Purchases.getOfferings();
      
      if (!offerings.current) {
        throw new Error('No offerings available');
      }

      // Find the package that matches the SKU
      const targetPackage = offerings.current.availablePackages.find(
        (pkg: PurchasesPackage) => pkg.product.identifier === sku
      );

      if (!targetPackage) {
        throw new Error(`Package not found for SKU: ${sku}`);
      }

      // Make the purchase - RevenueCat will automatically apply intro pricing if available
      const purchaseResult: MakePurchaseResult = await Purchases.purchasePackage(targetPackage);
      
      // Handle successful purchase
      if (purchaseResult.customerInfo.entitlements.active) {
        await this.saveSubscriptionStatus(purchaseResult);
        Alert.alert('Success!', 'Your subscription with promotional offer has been activated.');
      } else {
        throw new Error('Purchase completed but no active entitlements found');
      }

    } catch (error: any) {
      if (error.userCancelled) {
        // Re-throw the cancellation error so calling code can handle it
        throw error;
      }
      
      const errorMessage = error.message || 'An error occurred during purchase.';
      Alert.alert('Purchase Error', errorMessage);
      throw error;
    }
  }

  // Development override methods
  setDevOverride(active: boolean): void {
    if (__DEV__) {
      this.isDevOverrideActive = active;
    }
  }

  getDevOverrideStatus(): boolean {
    return __DEV__ && this.isDevOverrideActive;
  }

  // Debug method to test RevenueCat connection
  async testConnection(): Promise<{ success: boolean; error?: string; details?: any }> {
    try {
      if (!this.isInitialized) {
        return { 
          success: false, 
          error: 'PurchasesService not initialized. Call initialize() first.' 
        };
      }

      // Test basic connection by getting customer info
      const customerInfo = await Purchases.getCustomerInfo();
      
      // Test offerings
      const offerings = await Purchases.getOfferings();
      
      // Get available subscriptions to check product IDs
      const subscriptions = await this.getAvailableSubscriptions();
      
      return {
        success: true,
        details: {
          platform: Platform.OS,
          customerInfo: {
            originalAppUserId: customerInfo.originalAppUserId,
            activeSubscriptions: customerInfo.activeSubscriptions.length,
          },
          offerings: {
            hasCurrent: !!offerings.current,
            currentIdentifier: offerings.current?.identifier,
            availablePackages: offerings.current?.availablePackages?.length || 0,
            allOfferings: Object.keys(offerings.all || {}),
          },
          subscriptions: {
            count: subscriptions.length,
            productIds: subscriptions.map(sub => sub.product.identifier),
            expectedIds: {
              weekly: getProductId('WEEKLY'),
              monthly: getProductId('MONTHLY'),
              yearly: getProductId('YEARLY'),
            }
          }
        }
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Unknown error',
        details: {
          code: error.code,
          underlyingErrorMessage: error.underlyingErrorMessage,
        }
      };
    }
  }
}

export default PurchasesService;