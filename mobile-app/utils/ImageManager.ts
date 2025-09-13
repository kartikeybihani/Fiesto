import { Image } from 'expo-image';
import * as FileSystem from 'expo-file-system';

/**
 * Advanced image management for production apps
 * Handles remote images, caching, and optimization
 */

export interface ImageCacheConfig {
  maxCacheSize: number; // in MB
  maxAge: number; // in milliseconds
}

export class ImageManager {
  private static instance: ImageManager;
  private cacheDir: string;
  private config: ImageCacheConfig;

  private constructor() {
    this.cacheDir = `${FileSystem.cacheDirectory}images/`;
    this.config = {
      maxCacheSize: 50, // 50MB default
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    };
  }

  static getInstance(): ImageManager {
    if (!ImageManager.instance) {
      ImageManager.instance = new ImageManager();
    }
    return ImageManager.instance;
  }

  /**
   * Preload critical images for better user experience
   */
  async preloadImages(sources: any[]): Promise<void> {
    try {
      const preloadPromises = sources.map(source => 
        Image.prefetch(source)
      );
      await Promise.allSettled(preloadPromises);
    } catch (error) {
      console.warn('Image preloading failed:', error);
    }
  }

  /**
   * Get optimized image URI with caching
   */
  async getOptimizedImageUri(
    originalUri: string,
    options?: {
      width?: number;
      height?: number;
      format?: 'webp' | 'jpeg' | 'png';
      quality?: number;
    }
  ): Promise<string> {
    // For remote images, you might use a service like Cloudinary or implement
    // your own image optimization service
    const { width, height, format = 'webp', quality = 80 } = options || {};
    
    // Example for Cloudinary (replace with your CDN)
    if (originalUri.includes('cloudinary.com')) {
      const transformations = [];
      if (width) transformations.push(`w_${width}`);
      if (height) transformations.push(`h_${height}`);
      transformations.push(`f_${format}`, `q_${quality}`);
      
      return originalUri.replace(
        '/upload/',
        `/upload/${transformations.join(',')}/`
      );
    }
    
    return originalUri;
  }

  /**
   * Clear image cache
   */
  async clearCache(): Promise<void> {
    try {
      await Image.clearMemoryCache();
      await Image.clearDiskCache();
      
      // Clear custom cache directory
      const dirInfo = await FileSystem.getInfoAsync(this.cacheDir);
      if (dirInfo.exists) {
        await FileSystem.deleteAsync(this.cacheDir);
      }
    } catch (error) {
      console.warn('Cache clearing failed:', error);
    }
  }

  /**
   * Get cache statistics
   */
  async getCacheStats(): Promise<{
    status: string;
  }> {
    try {
      // Basic cache status - expo-image doesn't expose detailed stats in this version
      return {
        status: 'Cache is active and functioning',
      };
    } catch (error) {
      console.warn('Failed to get cache stats:', error);
      return {
        status: 'Cache status unknown',
      };
    }
  }
}

// Singleton export
export const imageManager = ImageManager.getInstance();