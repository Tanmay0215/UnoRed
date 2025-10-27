import { Card, UnoColor } from '../types/api';

/**
 * Determines if a card can be played on top of the current discard pile
 */
export function isCardPlayable(card: Card, topCard: Card, currentColor: UnoColor): boolean {
  // Wild cards can always be played
  if (card.type === 'wild' || card.type === 'wild_draw4') {
    return true;
  }

  // Same color can be played
  if (card.color === currentColor) {
    return true;
  }

  // Same type/value can be played (except for wild cards)
  if (topCard.type !== 'wild' && topCard.type !== 'wild_draw4') {
    if (card.type === topCard.type) {
      return true;
    }
    
    // Same number value
    if (card.type === 'number' && topCard.type === 'number' && card.value === topCard.value) {
      return true;
    }
  }

  return false;
}

/**
 * Gets all playable cards from a hand
 */
export function getPlayableCards(hand: Card[], topCard: Card, currentColor: UnoColor): Card[] {
  return hand.filter(card => isCardPlayable(card, topCard, currentColor));
}

/**
 * Gets the display color for a card (handles wild cards)
 */
export function getCardDisplayColor(card: Card, currentColor?: UnoColor): UnoColor | null {
  if (card.type === 'wild' || card.type === 'wild_draw4') {
    return currentColor || null;
  }
  return card.color;
}

/**
 * Gets the CSS class name for a UNO color
 */
export function getColorClassName(color: UnoColor | null, type: 'bg' | 'text' | 'border' = 'bg'): string {
  if (!color) return '';
  
  const colorMap = {
    red: 'uno-red',
    blue: 'uno-blue',
    green: 'uno-green',
    yellow: 'uno-yellow',
  };

  return `${type}-${colorMap[color]}`;
}

/**
 * Gets the next player index based on game direction
 */
export function getNextPlayerIndex(
  currentIndex: number, 
  playerCount: number, 
  direction: 'clockwise' | 'counterclockwise',
  skip: boolean = false
): number {
  const increment = direction === 'clockwise' ? 1 : -1;
  const skipMultiplier = skip ? 2 : 1;
  
  let nextIndex = currentIndex + (increment * skipMultiplier);
  
  // Handle wrap-around
  if (nextIndex >= playerCount) {
    nextIndex = nextIndex % playerCount;
  } else if (nextIndex < 0) {
    nextIndex = playerCount + nextIndex;
  }
  
  return nextIndex;
}

/**
 * Checks if a player should be highlighted as having UNO
 */
export function shouldShowUnoIndicator(player: { cardCount: number; hasCalledUno: boolean }): boolean {
  return player.cardCount === 1 && player.hasCalledUno;
}

/**
 * Checks if a player needs to call UNO
 */
export function needsToCallUno(cardCount: number, hasCalledUno: boolean): boolean {
  return cardCount === 1 && !hasCalledUno;
}

/**
 * Gets the card display text (for number cards)
 */
export function getCardDisplayText(card: Card): string {
  switch (card.type) {
    case 'number':
      return card.value?.toString() || '';
    case 'skip':
      return '⊘';
    case 'reverse':
      return '⟲';
    case 'draw2':
      return '+2';
    case 'wild':
      return 'W';
    case 'wild_draw4':
      return '+4';
    default:
      return '';
  }
}

/**
 * Gets the card display name for accessibility
 */
export function getCardDisplayName(card: Card): string {
  const colorName = card.color || 'wild';
  
  switch (card.type) {
    case 'number':
      return `${colorName} ${card.value}`;
    case 'skip':
      return `${colorName} skip`;
    case 'reverse':
      return `${colorName} reverse`;
    case 'draw2':
      return `${colorName} draw two`;
    case 'wild':
      return 'wild card';
    case 'wild_draw4':
      return 'wild draw four';
    default:
      return 'unknown card';
  }
}

/**
 * Formats a timestamp for display
 */
export function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

/**
 * Generates a unique card ID
 */
export function generateCardId(): string {
  return `card_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Validates game settings
 */
export function validateGameSettings(settings: { maxPlayers: number; isPrivate: boolean }): string[] {
  const errors: string[] = [];
  
  if (settings.maxPlayers < 2) {
    errors.push('Game must allow at least 2 players');
  }
  
  if (settings.maxPlayers > 10) {
    errors.push('Game cannot have more than 10 players');
  }
  
  return errors;
}

/**
 * Checks if a game is joinable
 */
export function isGameJoinable(game: { players: any[]; settings: { maxPlayers: number }; status: string }): boolean {
  return game.status === 'waiting' && game.players.length < game.settings.maxPlayers;
}
