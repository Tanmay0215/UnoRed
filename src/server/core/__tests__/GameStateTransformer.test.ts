import { GameStateTransformer } from '../GameStateTransformer';
import { UnoGameEngine } from '../UnoGameEngine';
import { GameEngineState } from '../../../shared/types/game';
import { UnoGameState } from '../../../shared/types/api';

describe('GameStateTransformer', () => {
  let transformer: GameStateTransformer;
  let gameEngine: UnoGameEngine;

  beforeEach(() => {
    transformer = new GameStateTransformer();
    gameEngine = UnoGameEngine.getInstance();
  });

  describe('engineToApiState', () => {
    it('should convert engine state to API state correctly', () => {
      const players = ['player1', 'player2', 'player3'];
      const engineState = gameEngine.initializeGame(players);
      const gameId = 'test_game_123';

      const apiState = transformer.engineToApiState(engineState, gameId);

      expect(apiState.id).toBe(gameId);
      expect(apiState.players).toHaveLength(players.length);
      expect(apiState.currentPlayerIndex).toBe(engineState.currentPlayerIndex);
      expect(apiState.direction).toBe(engineState.direction);
      expect(apiState.currentColor).toBe(engineState.currentColor);
      expect(apiState.gamePhase).toBe('playing');
      expect(apiState.drawPileCount).toBe(engineState.drawPile.length);

      // Check player mapping
      for (let i = 0; i < players.length; i++) {
        const apiPlayer = apiState.players[i];
        expect(apiPlayer.id).toBe(players[i]);
        expect(apiPlayer.username).toBe(players[i]);
        expect(apiPlayer.cardCount).toBe(engineState.hands[players[i]].length);
        expect(apiPlayer.isActive).toBe(i === engineState.currentPlayerIndex);
      }

      // Should have top card in discard pile
      expect(apiState.discardPile).toHaveLength(1);
    });

    it('should handle finished game state', () => {
      const players = ['player1', 'player2'];
      const engineState = gameEngine.initializeGame(players);
      
      // Simulate finished game
      engineState.gamePhase = 'finished';
      engineState.winner = 'player1';
      engineState.hands['player1'] = []; // Winner has no cards

      const apiState = transformer.engineToApiState(engineState, 'test_game');

      expect(apiState.gamePhase).toBe('finished');
      expect(apiState.winner).toBe('player1');
      expect(apiState.players[0].cardCount).toBe(0);
    });
  });

  describe('engineHandToApiCards', () => {
    it('should convert card IDs to API card format', () => {
      const engineState = gameEngine.initializeGame(['player1', 'player2']);
      const playerHand = engineState.hands['player1'];
      
      const apiCards = transformer.engineHandToApiCards(playerHand);

      expect(apiCards).toHaveLength(playerHand.length);
      
      for (const card of apiCards) {
        expect(card).toHaveProperty('id');
        expect(card).toHaveProperty('type');
        expect(card).toHaveProperty('color');
        expect(['number', 'skip', 'reverse', 'draw2', 'wild', 'wild_draw4']).toContain(card.type);
      }
    });
  });

  describe('createLobbyState', () => {
    it('should create lobby state correctly', () => {
      const gameId = 'lobby_game_123';
      const players = ['player1', 'player2', 'player3'];

      const lobbyState = transformer.createLobbyState(gameId, players);

      expect(lobbyState.id).toBe(gameId);
      expect(lobbyState.gamePhase).toBe('lobby');
      expect(lobbyState.players).toHaveLength(players.length);
      expect(lobbyState.currentPlayerIndex).toBe(0);
      expect(lobbyState.direction).toBe('clockwise');
      expect(lobbyState.discardPile).toHaveLength(0);
      expect(lobbyState.drawPileCount).toBe(0);

      // All players should have 0 cards in lobby
      for (const player of lobbyState.players) {
        expect(player.cardCount).toBe(0);
        expect(player.hasCalledUno).toBe(false);
      }

      // First player should be active
      expect(lobbyState.players[0].isActive).toBe(true);
      for (let i = 1; i < lobbyState.players.length; i++) {
        expect(lobbyState.players[i].isActive).toBe(false);
      }
    });
  });

  describe('updatePlayerInfo', () => {
    it('should update player usernames and avatars', () => {
      const gameState = transformer.createLobbyState('test', ['player1', 'player2']);
      
      const playerInfo = {
        'player1': { username: 'Alice', avatar: 'https://example.com/alice.png' },
        'player2': { username: 'Bob', avatar: 'https://example.com/bob.png' },
      };

      const updatedState = transformer.updatePlayerInfo(gameState, playerInfo);

      expect(updatedState.players[0].username).toBe('Alice');
      expect(updatedState.players[0].avatar).toBe('https://example.com/alice.png');
      expect(updatedState.players[1].username).toBe('Bob');
      expect(updatedState.players[1].avatar).toBe('https://example.com/bob.png');
    });

    it('should preserve original info when player info not provided', () => {
      const gameState = transformer.createLobbyState('test', ['player1', 'player2']);
      const originalUsername = gameState.players[0].username;
      const originalAvatar = gameState.players[0].avatar;
      
      const playerInfo = {
        'player2': { username: 'Bob', avatar: 'https://example.com/bob.png' },
      };

      const updatedState = transformer.updatePlayerInfo(gameState, playerInfo);

      expect(updatedState.players[0].username).toBe(originalUsername);
      expect(updatedState.players[0].avatar).toBe(originalAvatar);
      expect(updatedState.players[1].username).toBe('Bob');
    });
  });

  describe('validateStateConsistency', () => {
    it('should validate consistent engine state', () => {
      const engineState = gameEngine.initializeGame(['player1', 'player2']);
      
      const isValid = transformer.validateStateConsistency(engineState);
      expect(isValid).toBe(true);
    });

    it('should reject state with missing player hands', () => {
      const engineState = gameEngine.initializeGame(['player1', 'player2']);
      delete engineState.hands['player1'];
      
      const isValid = transformer.validateStateConsistency(engineState);
      expect(isValid).toBe(false);
    });

    it('should reject state with invalid current player index', () => {
      const engineState = gameEngine.initializeGame(['player1', 'player2']);
      engineState.currentPlayerIndex = 5; // Invalid index
      
      const isValid = transformer.validateStateConsistency(engineState);
      expect(isValid).toBe(false);
    });

    it('should reject playing state with empty discard pile', () => {
      const engineState = gameEngine.initializeGame(['player1', 'player2']);
      engineState.discardPile = []; // Invalid for playing state
      
      const isValid = transformer.validateStateConsistency(engineState);
      expect(isValid).toBe(false);
    });

    it('should reject state with invalid color', () => {
      const engineState = gameEngine.initializeGame(['player1', 'player2']);
      engineState.currentColor = 'purple'; // Invalid color
      
      const isValid = transformer.validateStateConsistency(engineState);
      expect(isValid).toBe(false);
    });
  });

  describe('createGameSummary', () => {
    it('should create game summary correctly', () => {
      const engineState = gameEngine.initializeGame(['player1', 'player2', 'player3']);
      
      // Simulate game end with different card counts
      engineState.gamePhase = 'finished';
      engineState.winner = 'player1';
      engineState.hands['player1'] = []; // Winner
      engineState.hands['player2'] = ['card1', 'card2']; // Second place
      engineState.hands['player3'] = ['card3', 'card4', 'card5']; // Third place

      const summary = transformer.createGameSummary(engineState, 'test_game');

      expect(summary.gameId).toBe('test_game');
      expect(summary.winner).toBe('player1');
      expect(summary.players).toHaveLength(3);

      // Check positions are assigned correctly (sorted by card count)
      const sortedPlayers = summary.players.sort((a, b) => a.position - b.position);
      expect(sortedPlayers[0].id).toBe('player1');
      expect(sortedPlayers[0].finalCardCount).toBe(0);
      expect(sortedPlayers[0].position).toBe(1);
      
      expect(sortedPlayers[1].id).toBe('player2');
      expect(sortedPlayers[1].finalCardCount).toBe(2);
      expect(sortedPlayers[1].position).toBe(2);
      
      expect(sortedPlayers[2].id).toBe('player3');
      expect(sortedPlayers[2].finalCardCount).toBe(3);
      expect(sortedPlayers[2].position).toBe(3);
    });
  });
});
