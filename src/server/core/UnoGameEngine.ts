import { Card, UnoColor } from '../../shared/types/api';
import { GameAction, GameEngineState } from '../../shared/types/game';
import { GAME_RULES, UNO_COLORS } from '../../shared/constants/gameConstants';

export interface UnoCard extends Card {
  id: string;
  type: 'number' | 'skip' | 'reverse' | 'draw2' | 'wild' | 'wild_draw4';
  color: UnoColor | null;
  value?: number;
}

export class UnoGameEngine {
  private static instance: UnoGameEngine;
  private cardRegistry: Map<string, UnoCard> = new Map();

  public static getInstance(): UnoGameEngine {
    if (!UnoGameEngine.instance) {
      UnoGameEngine.instance = new UnoGameEngine();
    }
    return UnoGameEngine.instance;
  }

  constructor() {
    // Initialize card registry with all possible cards
    this.initializeCardRegistry();
  }

  /**
   * Initializes the card registry with all UNO cards
   */
  private initializeCardRegistry(): void {
    const deck = this.createDeck();
    for (const card of deck) {
      this.cardRegistry.set(card.id, card);
    }
  }

  /**
   * Creates a standard UNO deck with proper card distribution
   */
  private createDeck(): UnoCard[] {
    const deck: UnoCard[] = [];
    let cardId = 0;

    // Add number cards for each color
    for (const color of UNO_COLORS) {
      // Add zeros (1 per color)
      deck.push({
        id: `card_${cardId++}`,
        type: 'number',
        color,
        value: 0
      });

      // Add 1-9 (2 per color)
      for (let value = 1; value <= 9; value++) {
        for (let i = 0; i < 2; i++) {
          deck.push({
            id: `card_${cardId++}`,
            type: 'number',
            color,
            value
          });
        }
      }

      // Add action cards (2 per color)
      const actionTypes = ['skip', 'reverse', 'draw2'] as const;
      for (const actionType of actionTypes) {
        for (let i = 0; i < 2; i++) {
          deck.push({
            id: `card_${cardId++}`,
            type: actionType,
            color,
          });
        }
      }
    }

    // Add wild cards (4 each)
    for (let i = 0; i < 4; i++) {
      deck.push({
        id: `card_${cardId++}`,
        type: 'wild',
        color: null,
      });
    }

    for (let i = 0; i < 4; i++) {
      deck.push({
        id: `card_${cardId++}`,
        type: 'wild_draw4',
        color: null,
      });
    }

    return deck;
  }

  /**
   * Shuffles an array using Fisher-Yates algorithm
   */
  private shuffleDeck(deck: UnoCard[]): UnoCard[] {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = shuffled[i];
      shuffled[i] = shuffled[j]!;
      shuffled[j] = temp!;
    }
    return shuffled;
  }

  /**
   * Initializes a new UNO game with the given players
   */
  public initializeGame(players: string[]): GameEngineState {
    if (players.length < GAME_RULES.MIN_PLAYERS || players.length > GAME_RULES.MAX_PLAYERS) {
      throw new Error(`Game requires ${GAME_RULES.MIN_PLAYERS}-${GAME_RULES.MAX_PLAYERS} players`);
    }

    // Create and shuffle deck
    const deck = this.shuffleDeck(this.createDeck());
    
    // Deal initial hands
    const hands: Record<string, string[]> = {};
    let deckIndex = 0;

    for (const player of players) {
      hands[player] = [];
      for (let i = 0; i < GAME_RULES.INITIAL_HAND_SIZE; i++) {
        const card = deck[deckIndex++];
        if (card) hands[player].push(card.id);
      }
    }

    // Find first valid starting card (not wild or action card)
    let startingCardIndex = deckIndex;
    while (startingCardIndex < deck.length) {
      const card = deck[startingCardIndex];
      if (card && card.type === 'number') {
        break;
      }
      startingCardIndex++;
    }

    // If no number card found, use the first card anyway
    if (startingCardIndex >= deck.length) {
      startingCardIndex = deckIndex;
    }

    const startingCard = deck[startingCardIndex];
    if (!startingCard) throw new Error('No starting card available');
    const discardPile = [startingCard.id];
    
    // Remove starting card from deck and create draw pile
    const drawPile = deck
      .filter((_, index) => index < deckIndex || index !== startingCardIndex)
      .map(card => card.id);

    return {
      players: [...players],
      currentPlayerIndex: 0,
      direction: 'clockwise',
      hands,
      discardPile,
      drawPile,
      currentColor: startingCard.color || 'red',
      lastPlayedCard: startingCard.id,
      gamePhase: 'playing',
      winner: undefined,
    };
  }

  /**
   * Gets the card object by ID from the registry
   */
  private getCardById(cardId: string): UnoCard | null {
    return this.cardRegistry.get(cardId) || null;
  }

  /**
   * Validates if a card can be played on the current discard pile
   */
  private canPlayCard(card: UnoCard, topCard: UnoCard, currentColor: UnoColor): boolean {
    // Wild cards can always be played
    if (card.type === 'wild' || card.type === 'wild_draw4') {
      return true;
    }

    // Must match color or type/value
    if (card.color === currentColor) {
      return true;
    }

    if (card.type === topCard.type) {
      return true;
    }

    if (card.type === 'number' && topCard.type === 'number' && card.value === topCard.value) {
      return true;
    }

    return false;
  }

  /**
   * Validates if a game action is legal
   */
  public validateAction(state: GameEngineState, playerId: string, action: GameAction): boolean {
    // Basic validations
    if (!state.players.includes(playerId)) {
      return false;
    }

    if (state.gamePhase !== 'playing') {
      return false;
    }

    const currentPlayer = state.players[state.currentPlayerIndex];
    if (currentPlayer !== playerId) {
      return false;
    }

    const playerHand = state.hands[playerId] || [];

    switch (action.type) {
      case 'play_card':
        if (!action.cardId) {
          return false;
        }

        // Check if player has the card
        if (!playerHand.includes(action.cardId)) {
          return false;
        }

        // Get card details
        const card = this.getCardById(action.cardId);
        if (!card) {
          return false;
        }

        // Get top card from discard pile
        const topCardId = state.discardPile[state.discardPile.length - 1];
        const topCard = this.getCardById(topCardId);
        if (!topCard) {
          return false;
        }

        // Check if card can be played
        if (!this.canPlayCard(card, topCard, state.currentColor as UnoColor)) {
          return false;
        }

        // Wild cards require color choice
        if ((card.type === 'wild' || card.type === 'wild_draw4') && !action.chosenColor) {
          return false;
        }

        return true;

      case 'draw_card':
        // Player can always draw a card if it's their turn
        return state.drawPile.length > 0;

      case 'call_uno':
        // Player can call UNO if they have exactly 2 cards (will have 1 after playing)
        return playerHand.length === 2;

      case 'skip_turn':
        // This might be used for forced skips due to action cards
        return true;

      default:
        return false;
    }
  }

  /**
   * Processes a game action and returns the new game state
   */
  public processAction(state: GameEngineState, playerId: string, action: GameAction): GameEngineState {
    if (!this.validateAction(state, playerId, action)) {
      throw new Error('Invalid action');
    }

    const newState: GameEngineState = {
      ...state,
      hands: { ...state.hands },
      discardPile: [...state.discardPile],
      drawPile: [...state.drawPile],
    };

    // Copy player hands to avoid mutation
    for (const player of state.players) {
      newState.hands[player] = [...state.hands[player]];
    }

    switch (action.type) {
      case 'play_card':
        this.processPlayCard(newState, playerId, action);
        break;

      case 'draw_card':
        this.processDrawCard(newState, playerId);
        break;

      case 'call_uno':
        // UNO call is just recorded, doesn't change game state significantly
        break;

      default:
        throw new Error(`Unsupported action type: ${action.type}`);
    }

    // Check for win condition
    if (this.isGameComplete(newState)) {
      newState.gamePhase = 'finished';
      newState.winner = this.getWinner(newState);
    }

    return newState;
  }

  /**
   * Processes playing a card
   */
  private processPlayCard(state: GameEngineState, playerId: string, action: GameAction): void {
    if (!action.cardId) return;

    const card = this.getCardById(action.cardId);
    if (!card) return;

    // Remove card from player's hand
    const playerHand = state.hands[playerId];
    const cardIndex = playerHand.indexOf(action.cardId);
    if (cardIndex !== -1) {
      playerHand.splice(cardIndex, 1);
    }

    // Add card to discard pile
    state.discardPile.push(action.cardId);
    state.lastPlayedCard = action.cardId;

    // Update current color
    if (card.type === 'wild' || card.type === 'wild_draw4') {
      state.currentColor = action.chosenColor || 'red';
    } else {
      state.currentColor = card.color || state.currentColor;
    }

    // Process special card effects
    this.processCardEffects(state, card, playerId);
  }

  /**
   * Processes special effects of action cards
   */
  private processCardEffects(state: GameEngineState, card: UnoCard, playerId: string): void {
    switch (card.type) {
      case 'skip':
        // Skip next player
        this.advanceTurn(state);
        this.advanceTurn(state);
        break;

      case 'reverse':
        // Reverse direction
        state.direction = state.direction === 'clockwise' ? 'counterclockwise' : 'clockwise';
        // In 2-player game, reverse acts like skip
        if (state.players.length === 2) {
          this.advanceTurn(state);
        }
        this.advanceTurn(state);
        break;

      case 'draw2':
        // Next player draws 2 cards and loses turn
        this.advanceTurn(state);
        const nextPlayer = state.players[state.currentPlayerIndex];
        this.drawCards(state, nextPlayer, 2);
        this.advanceTurn(state);
        break;

      case 'wild_draw4':
        // Next player draws 4 cards and loses turn
        this.advanceTurn(state);
        const targetPlayer = state.players[state.currentPlayerIndex];
        this.drawCards(state, targetPlayer, 4);
        this.advanceTurn(state);
        break;

      default:
        // Regular card, just advance turn
        this.advanceTurn(state);
        break;
    }
  }

  /**
   * Advances to the next player's turn
   */
  private advanceTurn(state: GameEngineState): void {
    if (state.direction === 'clockwise') {
      state.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
    } else {
      state.currentPlayerIndex = (state.currentPlayerIndex - 1 + state.players.length) % state.players.length;
    }
  }

  /**
   * Makes a player draw cards from the draw pile
   */
  private drawCards(state: GameEngineState, playerId: string, count: number): string[] {
    const drawnCards: string[] = [];
    const playerHand = state.hands[playerId];

    for (let i = 0; i < count && state.drawPile.length > 0; i++) {
      const cardId = state.drawPile.pop();
      if (cardId) {
        playerHand.push(cardId);
        drawnCards.push(cardId);
      }
    }

    // If draw pile is empty, shuffle discard pile (except top card) back into draw pile
    if (state.drawPile.length === 0 && state.discardPile.length > 1) {
      const topCard = state.discardPile.pop()!;
      state.drawPile = this.shuffleDeck(
        state.discardPile.map(id => this.getCardById(id)!).filter(Boolean)
      ).map(card => card.id);
      state.discardPile = [topCard];
    }

    return drawnCards;
  }

  /**
   * Processes drawing a card
   */
  private processDrawCard(state: GameEngineState, playerId: string): void {
    this.drawCards(state, playerId, 1);
    this.advanceTurn(state);
  }

  /**
   * Checks if the game is complete
   */
  public isGameComplete(state: GameEngineState): boolean {
    // Game is complete if any player has no cards
    for (const playerId in state.hands) {
      if (state.hands[playerId].length === 0) {
        return true;
      }
    }
    return false;
  }

  /**
   * Gets the winner of the game
   */
  public getWinner(state: GameEngineState): string | null {
    for (const playerId in state.hands) {
      if (state.hands[playerId].length === 0) {
        return playerId;
      }
    }
    return null;
  }

  /**
   * Gets the current player
   */
  public getCurrentPlayer(state: GameEngineState): string {
    if (!state.players || state.currentPlayerIndex >= state.players.length) {
      return '';
    }
    return state.players[state.currentPlayerIndex];
  }

  /**
   * Gets a player's hand
   */
  public getPlayerHand(state: GameEngineState, playerId: string): string[] {
    return state.hands[playerId] || [];
  }

  /**
   * Converts card IDs to card objects
   */
  public getCardsFromIds(cardIds: string[]): UnoCard[] {
    return cardIds.map(id => this.getCardById(id)).filter(Boolean) as UnoCard[];
  }

  /**
   * Gets the top card from the discard pile
   */
  public getTopCard(state: GameEngineState): UnoCard | null {
    if (state.discardPile.length === 0) return null;
    const topCardId = state.discardPile[state.discardPile.length - 1];
    return this.getCardById(topCardId);
  }
}
