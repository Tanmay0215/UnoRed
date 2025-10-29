/**
 * Card color enumeration for UNO cards
 */
export enum CardColor {
  RED = 'red',
  BLUE = 'blue',
  GREEN = 'green',
  YELLOW = 'yellow'
}

/**
 * Card type enumeration for all UNO card variants
 */
export enum CardType {
  NUMBER = 'number',
  SKIP = 'skip',
  REVERSE = 'reverse',
  DRAW_TWO = 'draw_two',
  WILD = 'wild',
  WILD_DRAW_FOUR = 'wild_draw_four'
}

/**
 * Interface representing a UNO card
 */
export interface UnoCard {
  /** Unique identifier for the card */
  id: string;
  /** Card color, null for wild cards */
  color: CardColor | null;
  /** Type of card (number, action, or wild) */
  type: CardType;
  /** Numeric value for number cards, null for action cards */
  value: number | null;
}

/**
 * Factory function to create a number card
 */
export function createNumberCard(color: CardColor, value: number): UnoCard {
  return {
    id: `${color}_${value}`,
    color,
    type: CardType.NUMBER,
    value
  };
}

/**
 * Factory function to create an action card
 */
export function createActionCard(color: CardColor, type: CardType.SKIP | CardType.REVERSE | CardType.DRAW_TWO): UnoCard {
  return {
    id: `${color}_${type}`,
    color,
    type,
    value: null
  };
}

/**
 * Factory function to create a wild card
 */
export function createWildCard(type: CardType.WILD | CardType.WILD_DRAW_FOUR, id?: string): UnoCard {
  return {
    id: id || `${type}_${Math.random().toString(36).substring(2, 11)}`,
    color: null,
    type,
    value: null
  };
}

/**
 * Factory function to create standard UNO cards with proper IDs
 */
export function createStandardCard(color: CardColor | null, type: CardType, value?: number): UnoCard {
  let id: string;
  
  if (color && type === CardType.NUMBER && value !== undefined) {
    id = `${color}_${value}`;
  } else if (color && type !== CardType.NUMBER) {
    id = `${color}_${type}`;
  } else {
    id = `${type}_${Math.random().toString(36).substring(2, 11)}`;
  }

  return {
    id,
    color,
    type,
    value: type === CardType.NUMBER ? value || null : null
  };
}

/**
 * Factory function to create a complete set of number cards for a specific color
 */
export function createNumberCardsForColor(color: CardColor): UnoCard[] {
  const cards: UnoCard[] = [];
  
  // Create one 0 card
  cards.push(createNumberCard(color, 0));
  
  // Create two of each number 1-9
  for (let value = 1; value <= 9; value++) {
    cards.push(createNumberCard(color, value));
    cards.push(createNumberCard(color, value));
  }
  
  return cards;
}

/**
 * Factory function to create a complete set of action cards for a specific color
 */
export function createActionCardsForColor(color: CardColor): UnoCard[] {
  return [
    createActionCard(color, CardType.SKIP),
    createActionCard(color, CardType.SKIP),
    createActionCard(color, CardType.REVERSE),
    createActionCard(color, CardType.REVERSE),
    createActionCard(color, CardType.DRAW_TWO),
    createActionCard(color, CardType.DRAW_TWO)
  ];
}

/**
 * Factory function to create all wild cards for a standard UNO deck
 */
export function createAllWildCards(): UnoCard[] {
  return [
    createWildCard(CardType.WILD),
    createWildCard(CardType.WILD),
    createWildCard(CardType.WILD),
    createWildCard(CardType.WILD),
    createWildCard(CardType.WILD_DRAW_FOUR),
    createWildCard(CardType.WILD_DRAW_FOUR),
    createWildCard(CardType.WILD_DRAW_FOUR),
    createWildCard(CardType.WILD_DRAW_FOUR)
  ];
}