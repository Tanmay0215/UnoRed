import { UnoCard, CardColor, CardType, createNumberCard, createActionCard, createWildCard } from '../types/card.js';

/**
 * Creates a standard 108-card UNO deck
 * - Number cards: 76 cards (0-9 in each color, one 0 per color, two 1-9 per color)
 * - Action cards: 24 cards (Skip, Reverse, Draw Two - 2 per color)
 * - Wild cards: 8 cards (4 Wild, 4 Wild Draw Four)
 */
export function createStandardDeck(): UnoCard[] {
  const deck: UnoCard[] = [];

  // Add number cards for each color
  Object.values(CardColor).forEach(color => {
    // Add one 0 card per color
    deck.push(createNumberCard(color, 0));
    
    // Add two cards for each number 1-9 per color
    for (let value = 1; value <= 9; value++) {
      deck.push(createNumberCard(color, value));
      deck.push(createNumberCard(color, value));
    }
  });

  // Add action cards for each color (2 of each type per color)
  Object.values(CardColor).forEach(color => {
    // Skip cards
    deck.push(createActionCard(color, CardType.SKIP));
    deck.push(createActionCard(color, CardType.SKIP));
    
    // Reverse cards
    deck.push(createActionCard(color, CardType.REVERSE));
    deck.push(createActionCard(color, CardType.REVERSE));
    
    // Draw Two cards
    deck.push(createActionCard(color, CardType.DRAW_TWO));
    deck.push(createActionCard(color, CardType.DRAW_TWO));
  });

  // Add Wild cards (4 of each type)
  for (let i = 0; i < 4; i++) {
    deck.push(createWildCard(CardType.WILD, `wild_${i + 1}`));
    deck.push(createWildCard(CardType.WILD_DRAW_FOUR, `wild_draw_four_${i + 1}`));
  }

  return deck;
}

/**
 * Shuffles an array of cards using the Fisher-Yates algorithm
 * This algorithm ensures each permutation is equally likely
 */
export function shuffleDeck(deck: UnoCard[]): UnoCard[] {
  const shuffled = [...deck]; // Create a copy to avoid mutating the original
  
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = shuffled[i]!;
    shuffled[i] = shuffled[j]!;
    shuffled[j] = temp;
  }
  
  return shuffled;
}

/**
 * Validates that a deck has the correct card distribution for a standard UNO deck
 */
export function validateDeck(deck: UnoCard[]): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Check total card count
  if (deck.length !== 108) {
    errors.push(`Expected 108 cards, found ${deck.length}`);
  }

  // Count cards by type and color
  const cardCounts = {
    numberCards: 0,
    actionCards: 0,
    wildCards: 0,
    colorCounts: {
      [CardColor.RED]: 0,
      [CardColor.BLUE]: 0,
      [CardColor.GREEN]: 0,
      [CardColor.YELLOW]: 0
    },
    numberValueCounts: {} as Record<number, number>,
    actionTypeCounts: {
      [CardType.SKIP]: 0,
      [CardType.REVERSE]: 0,
      [CardType.DRAW_TWO]: 0
    },
    wildTypeCounts: {
      [CardType.WILD]: 0,
      [CardType.WILD_DRAW_FOUR]: 0
    }
  };

  deck.forEach(card => {
    if (card.type === CardType.NUMBER) {
      cardCounts.numberCards++;
      if (card.color) {
        cardCounts.colorCounts[card.color]++;
      }
      if (card.value !== null) {
        cardCounts.numberValueCounts[card.value] = (cardCounts.numberValueCounts[card.value] || 0) + 1;
      }
    } else if (card.type === CardType.SKIP || card.type === CardType.REVERSE || card.type === CardType.DRAW_TWO) {
      cardCounts.actionCards++;
      if (card.color) {
        cardCounts.colorCounts[card.color]++;
      }
      cardCounts.actionTypeCounts[card.type]++;
    } else if (card.type === CardType.WILD || card.type === CardType.WILD_DRAW_FOUR) {
      cardCounts.wildCards++;
      cardCounts.wildTypeCounts[card.type]++;
    }
  });

  // Validate number cards (76 total)
  if (cardCounts.numberCards !== 76) {
    errors.push(`Expected 76 number cards, found ${cardCounts.numberCards}`);
  }

  // Validate action cards (24 total)
  if (cardCounts.actionCards !== 24) {
    errors.push(`Expected 24 action cards, found ${cardCounts.actionCards}`);
  }

  // Validate wild cards (8 total)
  if (cardCounts.wildCards !== 8) {
    errors.push(`Expected 8 wild cards, found ${cardCounts.wildCards}`);
  }

  // Validate color distribution (25 cards per color for colored cards)
  Object.entries(cardCounts.colorCounts).forEach(([color, count]) => {
    if (count !== 25) {
      errors.push(`Expected 25 ${color} cards, found ${count}`);
    }
  });

  // Validate number value distribution
  // 0: 4 cards (one per color)
  if (cardCounts.numberValueCounts[0] !== 4) {
    errors.push(`Expected 4 zero cards, found ${cardCounts.numberValueCounts[0] || 0}`);
  }
  // 1-9: 8 cards each (two per color)
  for (let value = 1; value <= 9; value++) {
    if (cardCounts.numberValueCounts[value] !== 8) {
      errors.push(`Expected 8 cards with value ${value}, found ${cardCounts.numberValueCounts[value] || 0}`);
    }
  }

  // Validate action type distribution (8 cards each)
  Object.entries(cardCounts.actionTypeCounts).forEach(([type, count]) => {
    if (count !== 8) {
      errors.push(`Expected 8 ${type} cards, found ${count}`);
    }
  });

  // Validate wild type distribution (4 cards each)
  Object.entries(cardCounts.wildTypeCounts).forEach(([type, count]) => {
    if (count !== 4) {
      errors.push(`Expected 4 ${type} cards, found ${count}`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Creates and shuffles a new standard UNO deck
 */
export function createShuffledDeck(): UnoCard[] {
  const deck = createStandardDeck();
  return shuffleDeck(deck);
}