import { useCallback, useEffect, useRef } from 'react';
import { useGame, gameActions } from '../contexts/GameContext';
import { apiService } from '../services/apiService';
import { gameApiService } from '../services/gameApiService';
import {
  GameSettings,
  Card,
  UnoColor,
  UnoGameState,
} from '../../shared/types/api';

/**
 * Custom hook for game API operations with integrated state management
 */
export function useGameApi() {
  const { state, dispatch } = useGame();
  const currentGameIdRef = useRef<string | null>(null);

  // Initialize user profile on mount (with retry limit)
  useEffect(() => {
    let retryCount = 0;
    const maxRetries = 2;
    let isMounted = true;

    const initializeUser = async () => {
      if (!isMounted) return;

      try {
        console.log('Initializing user profile...');
        dispatch(gameActions.setLoading(true));

        // Test connectivity first
        const isConnected = await apiService.testConnection();
        if (!isConnected) {
          throw new Error('Server not available');
        }

        const userProfile = await gameApiService.getUserProfile();
        console.log('User profile loaded:', userProfile);

        if (isMounted) {
          dispatch(gameActions.setCurrentUser(userProfile.user));
          retryCount = 0; // Reset on success
        }
      } catch (error) {
        if (!isMounted) return;

        console.error('Failed to load user profile:', error);
        retryCount++;

        if (retryCount >= maxRetries) {
          console.warn('Max retries reached for user profile initialization');
          dispatch(gameActions.setError('Cannot connect to server. Please check if the development server is running.'));
        } else {
          // Retry after a delay
          setTimeout(() => {
            if (isMounted && !state.currentUser) {
              initializeUser();
            }
          }, 5000);
        }
      } finally {
        if (isMounted) {
          dispatch(gameActions.setLoading(false));
        }
      }
    };

    if (!state.currentUser && retryCount < maxRetries) {
      console.log('No current user, initializing...');
      initializeUser();
    }

    return () => {
      isMounted = false;
    };
  }, []); // Remove state.currentUser dependency to prevent infinite loops

  // Setup game state polling when game changes
  useEffect(() => {
    const gameId = state.gameState?.id;

    if (gameId && gameId !== currentGameIdRef.current) {
      // Stop previous polling
      if (currentGameIdRef.current) {
        gameApiService.stopGameStatePolling(currentGameIdRef.current);
      }

      // Start new polling
      gameApiService.startGameStatePolling(
        gameId,
        (gameState, playerHand) => {
          dispatch(gameActions.setGameState(gameState));
          if (playerHand) {
            dispatch(gameActions.setPlayerHand(playerHand));
          }
        },
        (error) => {
          dispatch(gameActions.setError(`Game sync error: ${error.message}`));
        }
      );

      currentGameIdRef.current = gameId;
    } else if (!gameId && currentGameIdRef.current) {
      // Stop polling when leaving game
      gameApiService.stopGameStatePolling(currentGameIdRef.current);
      currentGameIdRef.current = null;
    }

    // Cleanup on unmount
    return () => {
      if (currentGameIdRef.current) {
        gameApiService.stopGameStatePolling(currentGameIdRef.current);
      }
    };
  }, [state.gameState?.id, dispatch]);

  // API operation functions
  const loadAvailableGames = useCallback(async (forceRefresh = false) => {
    try {
      dispatch(gameActions.setLoading(true));
      dispatch(gameActions.setError(null));

      const response = await gameApiService.getAvailableGames(forceRefresh);
      dispatch(gameActions.setAvailableGames(response.games));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load games';
      dispatch(gameActions.setError(errorMessage));
      console.error('Failed to load available games:', error);
    } finally {
      dispatch(gameActions.setLoading(false));
    }
  }, [dispatch]);

  const createGame = useCallback(async (settings: GameSettings) => {
    try {
      dispatch(gameActions.setLoading(true));
      dispatch(gameActions.setError(null));

      // Test server connectivity first
      console.log('Testing server connectivity before creating game...');
      const isConnected = await apiService.testConnection();
      if (!isConnected) {
        throw new Error('Cannot connect to server. Please make sure the development server is running with "npm run dev".');
      }

      console.log('Server connectivity confirmed, creating game...');
      const response = await apiService.createGame(settings);

      // Refresh available games to show the new game
      await loadAvailableGames(true);

      return response;
    } catch (error) {
      let errorMessage = error instanceof Error ? error.message : 'Failed to create game';

      // Provide more helpful error messages
      if (errorMessage.includes('failed to fetch') || errorMessage.includes('fetch')) {
        errorMessage = 'Cannot connect to server. Please make sure the development server is running with "npm run dev".';
      }

      dispatch(gameActions.setError(errorMessage));
      console.error('Failed to create game:', error);
      throw error;
    } finally {
      dispatch(gameActions.setLoading(false));
    }
  }, [dispatch, loadAvailableGames]);

  const joinGame = useCallback(async (gameId: string) => {
    try {
      dispatch(gameActions.setLoading(true));
      dispatch(gameActions.setError(null));

      const response = await apiService.joinGame(gameId);

      // Update game state and switch to game screen
      dispatch(gameActions.setGameState(response.gameState));
      dispatch(gameActions.setCurrentScreen('game'));

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to join game';
      dispatch(gameActions.setError(errorMessage));
      console.error('Failed to join game:', error);
      throw error;
    } finally {
      dispatch(gameActions.setLoading(false));
    }
  }, [dispatch]);

  const leaveGame = useCallback(async (gameId: string) => {
    try {
      dispatch(gameActions.setLoading(true));
      dispatch(gameActions.setError(null));

      await apiService.leaveGame(gameId);

      // Reset game state and return to lobby
      dispatch(gameActions.resetGameState());
      dispatch(gameActions.setCurrentScreen('lobby'));

      // Refresh available games
      await loadAvailableGames(true);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to leave game';
      dispatch(gameActions.setError(errorMessage));
      console.error('Failed to leave game:', error);
    } finally {
      dispatch(gameActions.setLoading(false));
    }
  }, [dispatch, loadAvailableGames]);

  const startGame = useCallback(async (gameId: string) => {
    try {
      dispatch(gameActions.setLoading(true));
      dispatch(gameActions.setError(null));

      // Test server connectivity first
      console.log('Testing server connectivity before starting game...');
      const isConnected = await apiService.testConnection();
      if (!isConnected) {
        throw new Error('Cannot connect to server. Please make sure the development server is running with "npm run dev".');
      }

      console.log('Server connectivity confirmed, starting game...');
      const response = await apiService.startGame(gameId);

      // Update game state
      dispatch(gameActions.setGameState(response.gameState));

      return response;
    } catch (error) {
      let errorMessage = error instanceof Error ? error.message : 'Failed to start game';

      // Provide more helpful error messages
      if (errorMessage.includes('failed to fetch') || errorMessage.includes('fetch')) {
        errorMessage = 'Cannot connect to server. Please make sure the development server is running with "npm run dev".';
      }

      dispatch(gameActions.setError(errorMessage));
      console.error('Failed to start game:', error);
      throw error;
    } finally {
      dispatch(gameActions.setLoading(false));
    }
  }, [dispatch]);

  const playCard = useCallback(async (card: Card, selectedColor?: UnoColor) => {
    if (!state.gameState) {
      throw new Error('No active game');
    }

    try {
      dispatch(gameActions.setError(null));

      // Optimistic update function
      const optimisticUpdate = (gameState: UnoGameState): UnoGameState => {
        // Simple optimistic update - remove card from discard pile preview
        return {
          ...gameState,
          discardPile: [card, ...gameState.discardPile],
          currentColor: selectedColor || card.color || gameState.currentColor,
        };
      };

      const response = await gameApiService.playCardOptimistic(
        state.gameState.id,
        card,
        selectedColor as UnoColor,
        optimisticUpdate
      );

      // Update state with server response
      dispatch(gameActions.setGameState(response.gameState));
      dispatch(gameActions.setPlayerHand(response.playerHand));
      dispatch(gameActions.setSelectedCard(null));

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to play card';
      dispatch(gameActions.setError(errorMessage));
      console.error('Failed to play card:', error);
      throw error;
    }
  }, [state.gameState, dispatch]);

  const drawCard = useCallback(async () => {
    if (!state.gameState) {
      throw new Error('No active game');
    }

    try {
      dispatch(gameActions.setError(null));

      // Optimistic update function
      const optimisticUpdate = (gameState: UnoGameState): UnoGameState => {
        return {
          ...gameState,
          drawPileCount: Math.max(0, gameState.drawPileCount - 1),
        };
      };

      const response = await gameApiService.drawCardOptimistic(
        state.gameState.id,
        optimisticUpdate
      );

      // Update state with server response
      dispatch(gameActions.setGameState(response.gameState));
      dispatch(gameActions.setPlayerHand(response.playerHand));

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to draw card';
      dispatch(gameActions.setError(errorMessage));
      console.error('Failed to draw card:', error);
      throw error;
    }
  }, [state.gameState, dispatch]);

  const callUno = useCallback(async () => {
    if (!state.gameState) {
      throw new Error('No active game');
    }

    try {
      dispatch(gameActions.setError(null));

      const response = await apiService.callUno(state.gameState.id);

      // Update state with server response
      dispatch(gameActions.setGameState(response.gameState));
      dispatch(gameActions.setShowUnoButton(false));

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to call UNO';
      dispatch(gameActions.setError(errorMessage));
      console.error('Failed to call UNO:', error);
      throw error;
    }
  }, [state.gameState, dispatch]);

  const refreshGameState = useCallback(async () => {
    if (!state.gameState) {
      return;
    }

    try {
      const response = await gameApiService.getGameState(state.gameState.id, false);
      dispatch(gameActions.setGameState(response.gameState));

      if (response.playerHand) {
        dispatch(gameActions.setPlayerHand(response.playerHand));
      }
    } catch (error) {
      console.error('Failed to refresh game state:', error);
      dispatch(gameActions.setError('Failed to refresh game state'));
    }
  }, [state.gameState, dispatch]);

  // Return API functions and state
  return {
    // State
    isLoading: state.isLoading,
    error: state.error,

    // Game management
    loadAvailableGames,
    createGame,
    joinGame,
    leaveGame,
    startGame,

    // Game actions
    playCard,
    drawCard,
    callUno,
    refreshGameState,

    // Utility
    clearError: useCallback(() => dispatch(gameActions.setError(null)), [dispatch]),
  };
}