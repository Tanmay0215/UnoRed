import { apiService } from './apiService';
import {
  UnoGameState,
  Card,
  UnoColor,
  GameStateResponse,
  GetAvailableGamesResponse,
  UserProfileResponse,
} from '../../shared/types/api';

/**
 * Game-specific API service with real-time polling and caching
 */
class GameApiService {
  private pollingIntervals: Map<string, NodeJS.Timeout> = new Map();
  private gameStateCache: Map<string, { state: UnoGameState; timestamp: number }> = new Map();
  private pollingErrors: Map<string, number> = new Map(); // Track consecutive errors per game
  private readonly CACHE_TTL = 15000; // 15 seconds cache TTL
  private readonly POLLING_INTERVAL = 10000; // 10 seconds polling interval (further reduced frequency)
  private readonly MAX_POLLING_ERRORS = 2; // Stop polling after 2 consecutive errors

  /**
   * Start polling for game state updates
   */
  startGameStatePolling(
    gameId: string,
    onUpdate: (gameState: UnoGameState, playerHand?: Card[]) => void,
    onError?: (error: Error) => void
  ): void {
    // Clear existing polling for this game
    this.stopGameStatePolling(gameId);

    const pollGameState = async () => {
      try {
        const response = await apiService.getGameState(gameId);

        // Reset error count on success
        this.pollingErrors.delete(gameId);

        // Update cache
        this.gameStateCache.set(gameId, {
          state: response.gameState,
          timestamp: Date.now(),
        });

        // Notify callback
        onUpdate(response.gameState, response.playerHand);
      } catch (error) {
        console.error(`Error polling game state for ${gameId}:`, error);

        // Track consecutive errors
        const errorCount = (this.pollingErrors.get(gameId) || 0) + 1;
        this.pollingErrors.set(gameId, errorCount);

        // Stop polling after too many consecutive errors
        if (errorCount >= this.MAX_POLLING_ERRORS) {
          console.warn(`Stopping polling for game ${gameId} after ${errorCount} consecutive errors`);
          this.stopGameStatePolling(gameId);
          if (onError) {
            onError(new Error(`Polling stopped after ${errorCount} consecutive errors`));
          }
          return;
        }

        if (onError) {
          onError(error instanceof Error ? error : new Error('Unknown polling error'));
        }
      }
    };

    // Initial fetch
    pollGameState();

    // Set up polling interval
    const intervalId = setInterval(pollGameState, this.POLLING_INTERVAL);
    this.pollingIntervals.set(gameId, intervalId);

    console.log(`Started polling for game ${gameId}`);
  }

  /**
   * Stop polling for game state updates
   */
  stopGameStatePolling(gameId: string): void {
    const intervalId = this.pollingIntervals.get(gameId);
    if (intervalId) {
      clearInterval(intervalId);
      this.pollingIntervals.delete(gameId);
      console.log(`Stopped polling for game ${gameId}`);
    }
  }

  /**
   * Stop all active polling
   */
  stopAllPolling(): void {
    for (const [gameId, intervalId] of this.pollingIntervals) {
      clearInterval(intervalId);
      console.log(`Stopped polling for game ${gameId}`);
    }
    this.pollingIntervals.clear();
  }

  /**
   * Get cached game state if available and fresh
   */
  getCachedGameState(gameId: string): UnoGameState | null {
    const cached = this.gameStateCache.get(gameId);
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      return cached.state;
    }
    return null;
  }

  /**
   * Get game state with caching
   */
  async getGameState(gameId: string, useCache = true): Promise<GameStateResponse> {
    // Check cache first if enabled
    if (useCache) {
      const cached = this.getCachedGameState(gameId);
      if (cached) {
        return {
          type: 'game_state',
          gameState: cached,
        };
      }
    }

    // Fetch from API
    const response = await apiService.getGameState(gameId);

    // Update cache
    this.gameStateCache.set(gameId, {
      state: response.gameState,
      timestamp: Date.now(),
    });

    return response;
  }

  /**
   * Batch fetch multiple game states
   */
  async getMultipleGameStates(gameIds: string[]): Promise<Map<string, UnoGameState>> {
    const results = new Map<string, UnoGameState>();

    // Use Promise.allSettled to handle partial failures
    const promises = gameIds.map(async (gameId) => {
      try {
        const response = await this.getGameState(gameId);
        return { gameId, gameState: response.gameState };
      } catch (error) {
        console.error(`Failed to fetch game state for ${gameId}:`, error);
        return { gameId, gameState: null };
      }
    });

    const settled = await Promise.allSettled(promises);

    settled.forEach((result) => {
      if (result.status === 'fulfilled' && result.value.gameState) {
        results.set(result.value.gameId, result.value.gameState);
      }
    });

    return results;
  }

  /**
   * Get available games with automatic refresh
   */
  async getAvailableGames(forceRefresh = false): Promise<GetAvailableGamesResponse> {
    // For now, just call the API service directly
    // In the future, we could add cache-busting parameters
    if (forceRefresh) {
      // Force refresh by clearing any relevant caches
      // This is a placeholder for future cache implementation
    }

    return apiService.getAvailableGames();
  }

  /**
   * Get user profile with caching
   */
  private userProfileCache: { profile: UserProfileResponse; timestamp: number } | null = null;
  private readonly USER_PROFILE_CACHE_TTL = 300000; // 5 minutes

  async getUserProfile(useCache = true): Promise<UserProfileResponse> {
    // Check cache first if enabled
    if (useCache && this.userProfileCache) {
      const age = Date.now() - this.userProfileCache.timestamp;
      if (age < this.USER_PROFILE_CACHE_TTL) {
        return this.userProfileCache.profile;
      }
    }

    // Fetch from API
    const profile = await apiService.getUserProfile();

    // Update cache
    this.userProfileCache = {
      profile,
      timestamp: Date.now(),
    };

    return profile;
  }

  /**
   * Play card with optimistic updates
   */
  async playCardOptimistic(
    gameId: string,
    card: Card,
    selectedColor?: UnoColor,
    optimisticUpdate?: (gameState: UnoGameState) => UnoGameState
  ) {
    // Apply optimistic update if provided
    if (optimisticUpdate) {
      const cachedState = this.getCachedGameState(gameId);
      if (cachedState) {
        const optimisticState = optimisticUpdate(cachedState);
        this.gameStateCache.set(gameId, {
          state: optimisticState,
          timestamp: Date.now(),
        });
      }
    }

    try {
      // Make the actual API call
      const response = await apiService.playCard(gameId, card, selectedColor);

      // Update cache with real response
      this.gameStateCache.set(gameId, {
        state: response.gameState,
        timestamp: Date.now(),
      });

      return response;
    } catch (error) {
      // Revert optimistic update on error by clearing cache
      this.gameStateCache.delete(gameId);
      throw error;
    }
  }

  /**
   * Draw card with optimistic updates
   */
  async drawCardOptimistic(
    gameId: string,
    optimisticUpdate?: (gameState: UnoGameState) => UnoGameState
  ) {
    // Apply optimistic update if provided
    if (optimisticUpdate) {
      const cachedState = this.getCachedGameState(gameId);
      if (cachedState) {
        const optimisticState = optimisticUpdate(cachedState);
        this.gameStateCache.set(gameId, {
          state: optimisticState,
          timestamp: Date.now(),
        });
      }
    }

    try {
      // Make the actual API call
      const response = await apiService.drawCard(gameId);

      // Update cache with real response
      this.gameStateCache.set(gameId, {
        state: response.gameState,
        timestamp: Date.now(),
      });

      return response;
    } catch (error) {
      // Revert optimistic update on error by clearing cache
      this.gameStateCache.delete(gameId);
      throw error;
    }
  }

  /**
   * Clear all caches
   */
  clearCaches(): void {
    this.gameStateCache.clear();
    this.userProfileCache = null;
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): {
    gameStates: number;
    userProfile: boolean;
    activePolling: number;
  } {
    return {
      gameStates: this.gameStateCache.size,
      userProfile: this.userProfileCache !== null,
      activePolling: this.pollingIntervals.size,
    };
  }

  /**
   * Cleanup resources
   */
  cleanup(): void {
    this.stopAllPolling();
    this.clearCaches();
  }
}

// Create and export singleton instance
export const gameApiService = new GameApiService();

// Export class for testing
export { GameApiService };