import AsyncStorage from '@react-native-async-storage/async-storage';

interface PlayerData {
  playerCount: number;
  playerNames: string[];
}

class SessionStorage {
  private static instance: SessionStorage;
  private playerDataCache: PlayerData | null = null;
  private cacheTimestamp: number = 0;
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  static getInstance(): SessionStorage {
    if (!SessionStorage.instance) {
      SessionStorage.instance = new SessionStorage();
    }
    return SessionStorage.instance;
  }

  private isCacheValid(): boolean {
    return this.playerDataCache !== null && 
           (Date.now() - this.cacheTimestamp) < this.CACHE_DURATION;
  }

  async getPlayerData(): Promise<PlayerData> {
    // Return cached data if valid
    if (this.isCacheValid() && this.playerDataCache) {
      return this.playerDataCache;
    }

    try {
      const [count, names] = await Promise.all([
        AsyncStorage.getItem("playerCount"),
        AsyncStorage.getItem("playerNames")
      ]);

      const playerData: PlayerData = {
        playerCount: count ? parseInt(count, 10) : 0,
        playerNames: names ? JSON.parse(names) : []
      };

      // Update cache
      this.playerDataCache = playerData;
      this.cacheTimestamp = Date.now();

      return playerData;
    } catch (error) {
      console.error("Error loading player data:", error);
      
      // Return cached data if available, otherwise return defaults
      if (this.playerDataCache) {
        return this.playerDataCache;
      }
      
      return { playerCount: 0, playerNames: [] };
    }
  }

  async savePlayerData(playerNames: string[]): Promise<void> {
    try {
      const playerCount = playerNames.length;
      
      await Promise.all([
        AsyncStorage.setItem("playerCount", playerCount.toString()),
        AsyncStorage.setItem("playerNames", JSON.stringify(playerNames))
      ]);

      // Update cache immediately
      this.playerDataCache = { playerCount, playerNames };
      this.cacheTimestamp = Date.now();
    } catch (error) {
      console.error("Error saving player data:", error);
      throw error;
    }
  }

  // Force cache refresh
  invalidateCache(): void {
    this.playerDataCache = null;
    this.cacheTimestamp = 0;
  }

  // Get cached data synchronously (returns null if no cache)
  getCachedPlayerData(): PlayerData | null {
    return this.isCacheValid() ? this.playerDataCache : null;
  }

  // Get cached data immediately, even if slightly stale (for instant UI)
  getCachedPlayerDataImmediate(): PlayerData | null {
    return this.playerDataCache;
  }
}

export default SessionStorage; 