import {
  GetAvailableGamesResponse,
  CreateGameResponse,
  JoinGameResponse,
  GameStateResponse,
  PlayCardResponse,
  DrawCardResponse,
  CallUnoResponse,
  UserProfileResponse,
  ErrorResponse,
  GameSettings,
  Card,
  UnoColor,
} from '../../shared/types/api';

class ApiService {
  private baseUrl = '/api';

  /**
   * Generic fetch wrapper with error handling
   */
  private async fetchApi<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        const errorData: ErrorResponse = await response.json().catch(() => ({
          type: 'error',
          message: `HTTP ${response.status}: ${response.statusText}`,
        }));
        throw new Error(errorData.message);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('An unexpected error occurred');
    }
  }

  /**
   * Get user profile information
   */
  async getUserProfile(): Promise<UserProfileResponse> {
    return this.fetchApi<UserProfileResponse>('/user/profile');
  }

  /**
   * Get list of available games
   */
  async getAvailableGames(): Promise<GetAvailableGamesResponse> {
    return this.fetchApi<GetAvailableGamesResponse>('/games/available');
  }

  /**
   * Create a new game
   */
  async createGame(settings: GameSettings): Promise<CreateGameResponse> {
    return this.fetchApi<CreateGameResponse>('/games/create', {
      method: 'POST',
      body: JSON.stringify(settings),
    });
  }

  /**
   * Join an existing game
   */
  async joinGame(gameId: string): Promise<JoinGameResponse> {
    return this.fetchApi<JoinGameResponse>(`/games/${gameId}/join`, {
      method: 'POST',
    });
  }

  /**
   * Get current game state
   */
  async getGameState(gameId: string): Promise<GameStateResponse> {
    return this.fetchApi<GameStateResponse>(`/games/${gameId}/state`);
  }

  /**
   * Play a card
   */
  async playCard(
    gameId: string,
    card: Card,
    selectedColor?: UnoColor
  ): Promise<PlayCardResponse> {
    return this.fetchApi<PlayCardResponse>(`/games/${gameId}/play-card`, {
      method: 'POST',
      body: JSON.stringify({ card, selectedColor }),
    });
  }

  /**
   * Draw a card
   */
  async drawCard(gameId: string): Promise<DrawCardResponse> {
    return this.fetchApi<DrawCardResponse>(`/games/${gameId}/draw-card`, {
      method: 'POST',
    });
  }

  /**
   * Call UNO
   */
  async callUno(gameId: string): Promise<CallUnoResponse> {
    return this.fetchApi<CallUnoResponse>(`/games/${gameId}/call-uno`, {
      method: 'POST',
    });
  }

  /**
   * Leave a game
   */
  async leaveGame(gameId: string): Promise<{ success: boolean }> {
    return this.fetchApi<{ success: boolean }>(`/games/${gameId}/leave`, {
      method: 'POST',
    });
  }

  /**
   * Start a game (host only)
   */
  async startGame(gameId: string): Promise<GameStateResponse> {
    return this.fetchApi<GameStateResponse>(`/games/${gameId}/start`, {
      method: 'POST',
    });
  }
}

// Create and export a singleton instance
export const apiService = new ApiService();

// Export the class for testing purposes
export { ApiService };
