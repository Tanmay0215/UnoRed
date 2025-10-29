import { UnoCard, CardColor, CardType } from '../types/card.js';

/**
 * Checks if two cards match by color or number according to UNO rules
 */
export function cardsMatch(playedCard: UnoCard, topCard: UnoCard): boolean {
  // Wild cards can always be played
  if (playedCard.type === CardType.WILD || playedCard.type === CardType.WILD_DRAW_FOUR) {
    return true;
  }

  // Cards match if they have the same color
  if (playedCard.color && topCard.color && playedCard.color === topCard.color) {
    return true;
  }

  // Number cards match if they have the same value
  if (playedCard.type === CardType.NUMBER && topCard.type === CardType.NUMBER) {
    return playedCard.value === topCard.value;
  }

  // Action cards match if they are the same type
  if (playedCard.type === topCard.type && 
      (playedCard.type === CardType.SKIP || 
       playedCard.type === CardType.REVERSE || 
       playedCard.type === CardType.DRAW_TWO)) {
    return true;
  }

  return false;
}

/**
 * Validates if a card can be played on top of another card
 * This is the main validation function for card plays
 */
export function canPlayCard(playedCard: UnoCard, topCard: UnoCard, currentColor?: CardColor): boolean {
  // If there's a current color set by a wild card, check against that
  if (currentColor && playedCard.color) {
    return playedCard.color === currentColor;
  }

  // Otherwise use standard matching rules
  return cardsMatch(playedCard, topCard);
}

/**
 * Validates wild card color selection
 */
export function isValidWildCardColor(color: CardColor): boolean {
  return Object.values(CardColor).includes(color);
}

/**
 * Checks if a card is a wild card
 */
export function isWildCard(card: UnoCard): boolean {
  return card.type === CardType.WILD || card.type === CardType.WILD_DRAW_FOUR;
}

/**
 * Checks if a card is an action card (Skip, Reverse, Draw Two)
 */
export function isActionCard(card: UnoCard): boolean {
  return card.type === CardType.SKIP || 
         card.type === CardType.REVERSE || 
         card.type === CardType.DRAW_TWO;
}

/**
 * Checks if a card is a number card
 */
export function isNumberCard(card: UnoCard): boolean {
  return card.type === CardType.NUMBER;
}

/**
 * Gets the point value of a card for scoring purposes
 */
export function getCardPoints(card: UnoCard): number {
  switch (card.type) {
    case CardType.NUMBER:
      return card.value || 0;
    case CardType.SKIP:
    case CardType.REVERSE:
    case CardType.DRAW_TWO:
      return 20;
    case CardType.WILD:
    case CardType.WILD_DRAW_FOUR:
      return 50;
    default:
      return 0;
  }
}

/**
 * Compares two cards for sorting purposes
 * Sort order: Color (Red, Blue, Green, Yellow), then Type (Number, Skip, Reverse, Draw Two), then Value
 */
export function compareCards(a: UnoCard, b: UnoCard): number {
  // Wild cards go to the end
  if (isWildCard(a) && !isWildCard(b)) return 1;
  if (!isWildCard(a) && isWildCard(b)) return -1;
  if (isWildCard(a) && isWildCard(b)) {
    return a.type.localeCompare(b.type);
  }

  // Compare by color first
  if (a.color && b.color) {
    const colorOrder = [CardColor.RED, CardColor.BLUE, CardColor.GREEN, CardColor.YELLOW];
    const aColorIndex = colorOrder.indexOf(a.color);
    const bColorIndex = colorOrder.indexOf(b.color);
    
    if (aColorIndex !== bColorIndex) {
      return aColorIndex - bColorIndex;
    }
  }

  // Then compare by type
  const typeOrder = [CardType.NUMBER, CardType.SKIP, CardType.REVERSE, CardType.DRAW_TWO];
  const aTypeIndex = typeOrder.indexOf(a.type);
  const bTypeIndex = typeOrder.indexOf(b.type);
  
  if (aTypeIndex !== bTypeIndex) {
    return aTypeIndex - bTypeIndex;
  }

  // Finally compare by value for number cards
  if (a.type === CardType.NUMBER && b.type === CardType.NUMBER) {
    return (a.value || 0) - (b.value || 0);
  }

  return 0;
}

/**
 * Sorts an array of cards using the standard UNO card order
 */
export function sortCards(cards: UnoCard[]): UnoCard[] {
  return [...cards].sort(compareCards);
}

/**
 * Finds all cards in a hand that can be played on the current top card
 */
export function getPlayableCards(hand: UnoCard[], topCard: UnoCard, currentColor?: CardColor): UnoCard[] {
  return hand.filter(card => canPlayCard(card, topCard, currentColor));
}

/**
 * Checks if a player has any playable cards
 */
export function hasPlayableCard(hand: UnoCard[], topCard: UnoCard, currentColor?: CardColor): boolean {
  return getPlayableCards(hand, topCard, currentColor).length > 0;
}

/**
 * Validates that a card exists in a player's hand
 */
export function cardExistsInHand(card: UnoCard, hand: UnoCard[]): boolean {
  return hand.some(handCard => handCard.id === card.id);
}

/**
 * Removes a card from a hand and returns the new hand
 */
export function removeCardFromHand(card: UnoCard, hand: UnoCard[]): UnoCard[] {
  const cardIndex = hand.findIndex(handCard => handCard.id === card.id);
  if (cardIndex === -1) {
    throw new Error(`Card ${card.id} not found in hand`);
  }
  
  return hand.filter((_, index) => index !== cardIndex);
}

/**
 * Adds a card to a hand and returns the new hand
 */
export function addCardToHand(card: UnoCard, hand: UnoCard[]): UnoCard[] {
  return [...hand, card];
}

/**
 * Gets the display name for a card
 */
export function getCardDisplayName(card: UnoCard): string {
  if (card.type === CardType.NUMBER) {
    return `${card.color} ${card.value}`;
  } else if (card.type === CardType.WILD) {
    return 'Wild';
  } else if (card.type === CardType.WILD_DRAW_FOUR) {
    return 'Wild Draw Four';
  } else {
    const typeNames = {
      [CardType.SKIP]: 'Skip',
      [CardType.REVERSE]: 'Reverse',
      [CardType.DRAW_TWO]: 'Draw Two'
    };
    return `${card.color} ${typeNames[card.type as keyof typeof typeNames]}`;
  }
}