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

// Request/Response interceptor types
type RequestInterceptor = (config: RequestInit & { url: string }) => RequestInit & { url: string };
type ResponseInterceptor = (response: Response) => Response | Promise<Response>;
type ErrorInterceptor = (error: Error) => Error | Promise<Error>;

// Retry configuration
interface RetryConfig {
  maxRetries: number;
  retryDelay: number;
  retryCondition: (error: Error, attempt: number) => boolean;
}

// API Service configuration
interface ApiServiceConfig {
  baseUrl: string;
  timeout: number;
  retryConfig: RetryConfig;
}

class ApiService {
  private baseUrl = '/api';
  private timeout = 60000; // 60 seconds - increased for Devvit environment
  private retryConfig: RetryConfig = {
    maxRetries: 1, // Reduced to 1 retry to prevent infinite loops
    retryDelay: 2000, // 2 second base delay
    retryCondition: (error: Error, attempt: number) => {
      // Only retry on specific server errors, not on fetch failures or timeouts
      const isServerError = error.message.includes('HTTP 5');

      // Don't retry on timeouts, aborts, or fetch failures
      const isTimeoutError = error.message.includes('timeout') || error.message.includes('aborted');
      const isFailedToFetch = error.message.toLowerCase().includes('failed to fetch');

      if (isFailedToFetch || isTimeoutError) {
        console.log(`Not retrying "${error.message}" - likely server issue or timeout`);
        return false;
      }

      // Only retry on server errors
      const shouldRetry = isServerError && attempt < this.retryConfig.maxRetries;

      console.log(`Retry condition check - attempt ${attempt}, error: ${error.message}, shouldRetry: ${shouldRetry}`);
      return shouldRetry;
    },
  };

  // Interceptor arrays
  private requestInterceptors: RequestInterceptor[] = [];
  private responseInterceptors: ResponseInterceptor[] = [];
  private errorInterceptors: ErrorInterceptor[] = [];

  constructor(config?: Partial<ApiServiceConfig>) {
    if (config) {
      this.baseUrl = config.baseUrl || this.baseUrl;
      this.timeout = config.timeout || this.timeout;
      this.retryConfig = { ...this.retryConfig, ...config.retryConfig };
    }

    // Add default request interceptor for logging
    this.addRequestInterceptor((config) => {
      console.log(`API Request: ${config.method || 'GET'} ${config.url}`);
      return config;
    });

    // Add default response interceptor for logging
    this.addResponseInterceptor((response) => {
      console.log(`API Response: ${response.status} ${response.url}`);
      return response;
    });

    // Add default error interceptor for logging and Reddit-specific error handling
    this.addErrorInterceptor((error) => {
      console.error('API Error:', error.message);
      console.error('API Error Stack:', error.stack);

      // Handle Reddit/Devvit specific errors
      if (error.message.includes('401') || error.message.includes('Unauthorized')) {
        console.warn('User authentication expired or invalid');
      } else if (error.message.includes('403') || error.message.includes('Forbidden')) {
        console.warn('User does not have permission for this action');
      } else if (error.message.includes('429') || error.message.includes('Too Many Requests')) {
        console.warn('Rate limit exceeded, please slow down requests');
      } else if (error.message.includes('503') || error.message.includes('Service Unavailable')) {
        console.warn('Reddit services temporarily unavailable');
      }

      return error;
    });
  }

  /**
   * Add request interceptor
   */
  addRequestInterceptor(interceptor: RequestInterceptor): void {
    this.requestInterceptors.push(interceptor);
  }

  /**
   * Add response interceptor
   */
  addResponseInterceptor(interceptor: ResponseInterceptor): void {
    this.responseInterceptors.push(interceptor);
  }

  /**
   * Add error interceptor
   */
  addErrorInterceptor(interceptor: ErrorInterceptor): void {
    this.errorInterceptors.push(interceptor);
  }

  /**
   * Sleep utility for retry delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Calculate exponential backoff delay
   */
  private calculateRetryDelay(attempt: number): number {
    return this.retryConfig.retryDelay * Math.pow(2, attempt - 1);
  }

  /**
   * Generic fetch wrapper with interceptors, timeout, and retry logic
   */
  private async fetchApi<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    let attempt = 0;
    let lastError: Error;

    while (attempt <= this.retryConfig.maxRetries) {
      attempt++;

      try {
        // Prepare request config
        let requestConfig: RequestInit & { url: string } = {
          url: `${this.baseUrl}${endpoint}`,
          headers: {
            'Content-Type': 'application/json',
            ...options.headers,
          },
          ...options,
        };

        // Apply request interceptors
        for (const interceptor of this.requestInterceptors) {
          requestConfig = interceptor(requestConfig);
        }

        // Create AbortController for timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
          console.log(`Request timeout after ${this.timeout}ms for ${requestConfig.url}`);
          controller.abort();
        }, this.timeout);

        // Make the request
        console.log('Making API request to:', requestConfig.url);
        let response: Response;

        try {
          response = await fetch(requestConfig.url, {
            ...requestConfig,
            signal: controller.signal,
          });
          console.log('API response status:', response.status);
        } catch (fetchError) {
          // Clear timeout on any fetch error
          clearTimeout(timeoutId);
          throw fetchError;
        }

        // Clear timeout on success
        clearTimeout(timeoutId);

        // Apply response interceptors
        for (const interceptor of this.responseInterceptors) {
          response = await interceptor(response);
        }

        // Handle HTTP errors
        if (!response.ok) {
          const errorData: ErrorResponse = await response.json().catch(() => ({
            type: 'error',
            message: `HTTP ${response.status}: ${response.statusText}`,
            code: `HTTP_${response.status}`,
          }));

          const error = new Error(errorData.message);

          // Apply error interceptors
          let processedError = error;
          for (const interceptor of this.errorInterceptors) {
            processedError = await interceptor(processedError);
          }

          throw processedError;
        }

        // Parse and return successful response
        return await response.json();

      } catch (error) {
        const apiError = error instanceof Error ? error : new Error('An unexpected error occurred');

        // Handle AbortError specifically
        if (apiError.name === 'AbortError' || apiError.message.includes('aborted')) {
          const timeoutError = new Error(`Request timeout after ${this.timeout}ms`);
          timeoutError.name = 'TimeoutError';
          lastError = timeoutError;

          console.log(`Request aborted/timed out for ${endpoint}`);

          // Don't retry on timeout errors
          throw timeoutError;
        }

        // Apply error interceptors
        let processedError = apiError;
        for (const interceptor of this.errorInterceptors) {
          processedError = await interceptor(processedError);
        }

        lastError = processedError;

        // Check if we should retry
        if (this.retryConfig.retryCondition(processedError, attempt)) {
          const delay = this.calculateRetryDelay(attempt);
          console.log(`Retrying request in ${delay}ms (attempt ${attempt}/${this.retryConfig.maxRetries})`);
          await this.sleep(delay);
          continue;
        }

        // No more retries, throw the error
        throw processedError;
      }
    }

    // This should never be reached, but TypeScript requires it
    throw lastError!;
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
      body: JSON.stringify({ cardId: card.id, chosenColor: selectedColor }),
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

  /**
   * Health check endpoint
   */
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.fetchApi<{ status: string; timestamp: string }>('/health');
  }

  /**
   * Test server connectivity with minimal retry
   */
  async testConnection(): Promise<boolean> {
    try {
      // Temporarily disable retries for connection test
      const originalMaxRetries = this.retryConfig.maxRetries;
      const originalTimeout = this.timeout;

      this.retryConfig.maxRetries = 0;
      this.timeout = 15000; // 15 second timeout for connection test - increased for Devvit

      await this.healthCheck();

      // Restore original config
      this.retryConfig.maxRetries = originalMaxRetries;
      this.timeout = originalTimeout;
      return true;
    } catch (error) {
      // Restore original config
      this.retryConfig.maxRetries = 1;
      this.timeout = 60000;
      console.error('Server connection test failed:', error);
      return false;
    }
  }

  /**
   * Configure retry settings
   */
  configureRetry(config: Partial<RetryConfig>): void {
    this.retryConfig = { ...this.retryConfig, ...config };
  }

  /**
   * Set request timeout
   */
  setTimeout(timeout: number): void {
    this.timeout = timeout;
  }

  /**
   * Clear all interceptors
   */
  clearInterceptors(): void {
    this.requestInterceptors.length = 0;
    this.responseInterceptors.length = 0;
    this.errorInterceptors.length = 0;
  }

  /**
   * Get current configuration
   */
  getConfig(): { baseUrl: string; timeout: number; retryConfig: RetryConfig } {
    return {
      baseUrl: this.baseUrl,
      timeout: this.timeout,
      retryConfig: { ...this.retryConfig },
    };
  }
}

// Create and export a singleton instance
export const apiService = new ApiService();

// Export the class for testing purposes
export { ApiService };
