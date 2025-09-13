import { InteractionManager } from 'react-native';

/**
 * PerformanceManager - Utility for managing app performance and memory
 */
class PerformanceManager {
  private static instance: PerformanceManager;
  private animationRefs: Map<string, any[]> = new Map();
  private isMonitoring = false;
  private memoryWarnings = 0;
  private monitoringInterval: ReturnType<typeof setInterval> | null = null;

  private constructor() {}

  static getInstance(): PerformanceManager {
    if (!PerformanceManager.instance) {
      PerformanceManager.instance = new PerformanceManager();
    }
    return PerformanceManager.instance;
  }

  /**
   * Register animation for cleanup
   */
  registerAnimation(screenId: string, animation: any): void {
    if (!this.animationRefs.has(screenId)) {
      this.animationRefs.set(screenId, []);
    }
    this.animationRefs.get(screenId)?.push(animation);
  }

  /**
   * Cleanup all animations for a specific screen
   */
  cleanupScreenAnimations(screenId: string): void {
    const animations = this.animationRefs.get(screenId);
    if (animations) {
      animations.forEach(animation => {
        if (animation && typeof animation.stop === 'function') {
          try {
            animation.stop();
          } catch (error) {
            // Ignore errors from already stopped animations
          }
        }
      });
      this.animationRefs.delete(screenId);
    }
  }

  /**
   * Cleanup all animations across the app
   */
  cleanupAllAnimations(): void {
    this.animationRefs.forEach((animations, screenId) => {
      animations.forEach(animation => {
        if (animation && typeof animation.stop === 'function') {
          try {
            animation.stop();
          } catch (error) {
            // Ignore errors from already stopped animations
          }
        }
      });
    });
    this.animationRefs.clear();
    this.memoryWarnings = 0;
  }

  /**
   * Defer heavy operations to after interactions
   */
  deferOperation(operation: () => void): void {
    InteractionManager.runAfterInteractions(() => {
      operation();
    });
  }

  /**
   * Monitor memory usage and warn if too many animations are running
   */
  startMemoryMonitoring(): void {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    
    // Check animation count every 10 seconds (reduced from 5)
    this.monitoringInterval = setInterval(() => {
      const totalAnimations = Array.from(this.animationRefs.values())
        .reduce((total, animations) => total + animations.length, 0);
      
      if (totalAnimations > 15) { // Reduced threshold from 20
        this.memoryWarnings++;
        console.warn(`Performance Warning: ${totalAnimations} animations running`);
        
        // Force cleanup if too many warnings
        if (this.memoryWarnings > 2) { // Reduced from 3
          this.cleanupAllAnimations();
          this.memoryWarnings = 0;
        }
      }
    }, 10000); // Increased from 5000ms
  }

  /**
   * Stop memory monitoring
   */
  stopMemoryMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
    this.isMonitoring = false;
  }

  /**
   * Get current animation count
   */
  getAnimationCount(): number {
    return Array.from(this.animationRefs.values())
      .reduce((total, animations) => total + animations.length, 0);
  }

  /**
   * Get memory usage statistics
   */
  getMemoryStats(): { totalAnimations: number; activeScreens: number; warnings: number } {
    return {
      totalAnimations: this.getAnimationCount(),
      activeScreens: this.animationRefs.size,
      warnings: this.memoryWarnings,
    };
  }

  /**
   * Cleanup on app unmount
   */
  destroy(): void {
    this.stopMemoryMonitoring();
    this.cleanupAllAnimations();
  }
}

export default PerformanceManager; 