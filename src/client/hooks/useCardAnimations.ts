import { useCallback, useRef } from 'react';
import { 
  animateCardPlay, 
  animateCardDraw, 
  animateCardFlip, 
  animateCardScale,
  animateCardEntrance,
  animateMultipleCardDraw,
  AnimationConfig 
} from '../utils/animations';

export interface UseCardAnimationsReturn {
  playCard: (cardElement: HTMLElement, discardPileElement: HTMLElement) => Promise<void>;
  drawCard: (drawPileElement: HTMLElement, handElement: HTMLElement) => Promise<void>;
  drawMultipleCards: (drawPileElement: HTMLElement, handElements: HTMLElement[], count: number) => Promise<void>;
  flipCard: (cardElement: HTMLElement) => Promise<void>;
  scaleCard: (cardElement: HTMLElement) => Promise<void>;
  entranceCard: (cardElement: HTMLElement) => Promise<void>;
  isAnimating: boolean;
}

export const useCardAnimations = (config: AnimationConfig = {}): UseCardAnimationsReturn => {
  const animatingRef = useRef(false);

  const setAnimating = useCallback((value: boolean) => {
    animatingRef.current = value;
  }, []);

  const playCard = useCallback(async (
    cardElement: HTMLElement, 
    discardPileElement: HTMLElement
  ): Promise<void> => {
    if (animatingRef.current) return;
    
    setAnimating(true);
    try {
      await animateCardPlay(cardElement, discardPileElement, config);
    } finally {
      setAnimating(false);
    }
  }, [config]);

  const drawCard = useCallback(async (
    drawPileElement: HTMLElement, 
    handElement: HTMLElement
  ): Promise<void> => {
    if (animatingRef.current) return;
    
    setAnimating(true);
    try {
      await animateCardDraw(drawPileElement, handElement, config);
    } finally {
      setAnimating(false);
    }
  }, [config]);

  const drawMultipleCards = useCallback(async (
    drawPileElement: HTMLElement,
    handElements: HTMLElement[],
    count: number
  ): Promise<void> => {
    if (animatingRef.current) return;
    
    setAnimating(true);
    try {
      const targetElements = handElements.slice(0, count);
      await animateMultipleCardDraw(drawPileElement, targetElements, {
        ...config,
        staggerDelay: 150
      });
    } finally {
      setAnimating(false);
    }
  }, [config]);

  const flipCard = useCallback(async (cardElement: HTMLElement): Promise<void> => {
    if (animatingRef.current) return;
    
    setAnimating(true);
    try {
      await animateCardFlip(cardElement, config);
    } finally {
      setAnimating(false);
    }
  }, [config]);

  const scaleCard = useCallback(async (cardElement: HTMLElement): Promise<void> => {
    if (animatingRef.current) return;
    
    setAnimating(true);
    try {
      await animateCardScale(cardElement, config);
    } finally {
      setAnimating(false);
    }
  }, [config]);

  const entranceCard = useCallback(async (cardElement: HTMLElement): Promise<void> => {
    if (animatingRef.current) return;
    
    setAnimating(true);
    try {
      await animateCardEntrance(cardElement, config);
    } finally {
      setAnimating(false);
    }
  }, [config]);

  return {
    playCard,
    drawCard,
    drawMultipleCards,
    flipCard,
    scaleCard,
    entranceCard,
    isAnimating: animatingRef.current
  };
};
