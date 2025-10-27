import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Card, UnoColor } from '../../../shared/types/api';
import { getCardDisplayText, getCardDisplayName, isCardPlayable } from '../../../shared/utils/gameUtils';
import { useCardAnimations } from '../../hooks/useCardAnimations';

interface PlayerHandProps {
  cards: Card[];
  playableCards: Card[];
  selectedCard?: Card | null;
  onCardSelect: (card: Card) => void;
  onCardPlay?: (card: Card) => void;
  isMyTurn: boolean;
  topCard?: Card;
  currentColor: UnoColor;
  className?: string;
  discardPileRef?: React.RefObject<HTMLElement>;
}

interface CardComponentProps {
  card: Card;
  isSelected: boolean;
  isPlayable: boolean;
  onClick: () => void;
  onDoubleClick?: () => void;
  disabled: boolean;
  index: number;
  animationClass?: string;
}

const CardComponent: React.FC<CardComponentProps> = ({
  card,
  isSelected,
  isPlayable,
  onClick,
  onDoubleClick,
  disabled,
  index,
  animationClass = ''
}) => {
  const [touchStartTime, setTouchStartTime] = useState<number | null>(null);
  const [hasTouchMoved, setHasTouchMoved] = useState(false);
  
  const cardText = getCardDisplayText(card);
  const cardName = getCardDisplayName(card);
  
  // Determine card color - wild cards show as black with color indicators
  const displayColor = card.type === 'wild' || card.type === 'wild_draw4' 
    ? null 
    : card.color;

  const cardColorClass = 
    displayColor === 'red' ? 'bg-uno-red' :
    displayColor === 'blue' ? 'bg-uno-blue' :
    displayColor === 'green' ? 'bg-uno-green' :
    displayColor === 'yellow' ? 'bg-uno-yellow' :
    'bg-gray-800'; // Wild cards

  // Handle touch interactions for better mobile experience
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartTime(Date.now());
    setHasTouchMoved(false);
    e.stopPropagation(); // Prevent parent touch handlers
  };

  const handleTouchMove = () => {
    setHasTouchMoved(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.stopPropagation(); // Prevent parent touch handlers
    
    if (disabled || hasTouchMoved) return;
    
    const touchDuration = touchStartTime ? Date.now() - touchStartTime : 0;
    
    // Double-tap detection (within 300ms)
    if (touchDuration < 300 && onDoubleClick) {
      onDoubleClick();
    } else {
      onClick();
    }
    
    setTouchStartTime(null);
    setHasTouchMoved(false);
  };

  return (
    <div
      className={`relative flex-shrink-0 transition-all duration-200 touch-target ${animationClass} ${
        disabled ? 'cursor-not-allowed' : 'cursor-pointer'
      }`}
      style={{
        transform: isSelected ? 'translateY(-12px) scale(1.05)' : 'translateY(0)',
        zIndex: isSelected ? 20 : 10 - index,
        minHeight: '44px', // Ensure minimum touch target
        minWidth: '44px',
      }}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      role="button"
      aria-label={`${cardName}${isPlayable ? ' (playable)' : ''}${isSelected ? ' (selected)' : ''}`}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {/* Card */}
      <div 
        className={`w-16 h-22 sm:w-20 sm:h-28 ${cardColorClass} rounded-lg border-2 flex flex-col items-center justify-center text-white font-bold shadow-lg transition-all duration-200 ${
          isSelected 
            ? 'border-reddit-orange ring-2 ring-reddit-orange ring-opacity-50' 
            : isPlayable && !disabled
              ? 'border-white/40 hover:border-yellow-400 hover:shadow-xl hover:scale-105'
              : disabled
                ? 'border-gray-500 opacity-50'
                : 'border-white/20'
        }`}
      >
        {/* Card Content */}
        <div className="text-center">
          {card.type === 'number' ? (
            <span className="text-lg sm:text-2xl">{cardText}</span>
          ) : (
            <div className="flex flex-col items-center">
              <span className="text-sm sm:text-lg">{cardText}</span>
              {(card.type === 'wild' || card.type === 'wild_draw4') && (
                <div className="flex space-x-0.5 mt-1">
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-uno-red rounded-full"></div>
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-uno-blue rounded-full"></div>
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-uno-green rounded-full"></div>
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-uno-yellow rounded-full"></div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Corner Numbers/Symbols */}
        <span className="absolute top-1 left-1 text-xs">{cardText}</span>
        <span className="absolute bottom-1 right-1 text-xs transform rotate-180">{cardText}</span>

        {/* Playable Indicator */}
        {isPlayable && !disabled && (
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full border border-yellow-600 flex items-center justify-center">
            <div className="w-2 h-2 bg-yellow-600 rounded-full animate-pulse"></div>
          </div>
        )}

        {/* Selection Glow */}
        {isSelected && (
          <div className="absolute inset-0 bg-reddit-orange opacity-20 rounded-lg animate-pulse"></div>
        )}
      </div>
    </div>
  );
};

export const PlayerHand: React.FC<PlayerHandProps> = ({
  cards,
  playableCards,
  selectedCard,
  onCardSelect,
  onCardPlay,
  isMyTurn,
  topCard,
  currentColor,
  className = '',
  discardPileRef
}) => {
  const [showScrollHint, setShowScrollHint] = useState(false);
  const [animatingCards, setAnimatingCards] = useState<Set<string>>(new Set());
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());
  const { playCard, scaleCard, isAnimating } = useCardAnimations();

  // Touch gesture handlers for swipe navigation
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 0) return;
    const touch = e.touches[0];
    if (!touch) return;
    setTouchStartX(touch.clientX);
    setTouchStartY(touch.clientY);
    setIsDragging(false);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (touchStartX === null || touchStartY === null || e.touches.length === 0) return;
    
    const touch = e.touches[0];
    if (!touch) return;
    
    const deltaX = Math.abs(touch.clientX - touchStartX);
    const deltaY = Math.abs(touch.clientY - touchStartY);
    
    // If horizontal movement is greater than vertical, it's a swipe
    if (deltaX > deltaY && deltaX > 10) {
      setIsDragging(true);
    }
  }, [touchStartX, touchStartY]);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (touchStartX === null || !scrollContainerRef.current || e.changedTouches.length === 0) {
      setTouchStartX(null);
      setTouchStartY(null);
      setIsDragging(false);
      return;
    }

    const touch = e.changedTouches[0];
    if (!touch) {
      setTouchStartX(null);
      setTouchStartY(null);
      setIsDragging(false);
      return;
    }
    
    const deltaX = touch.clientX - touchStartX;
    const container = scrollContainerRef.current;
    
    // Swipe threshold
    const swipeThreshold = 50;
    
    if (Math.abs(deltaX) > swipeThreshold && !isDragging) {
      // Calculate card width for navigation
      const cardWidth = 80; // Approximate card width including margin
      const currentScroll = container.scrollLeft;
      
      if (deltaX > 0) {
        // Swipe right - scroll left (previous cards)
        container.scrollTo({
          left: Math.max(0, currentScroll - cardWidth * 2),
          behavior: 'smooth'
        });
      } else {
        // Swipe left - scroll right (next cards)
        container.scrollTo({
          left: Math.min(container.scrollWidth - container.clientWidth, currentScroll + cardWidth * 2),
          behavior: 'smooth'
        });
      }
    }
    
    setTouchStartX(null);
    setTouchStartY(null);
    setIsDragging(false);
  }, [touchStartX, isDragging]);

  // Check if scrolling is needed
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      const needsScroll = container.scrollWidth > container.clientWidth;
      setShowScrollHint(needsScroll);
    }
  }, [cards]);

  // Auto-scroll to selected card
  useEffect(() => {
    if (selectedCard && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const selectedIndex = cards.findIndex(card => card.id === selectedCard.id);
      if (selectedIndex !== -1) {
        const cardWidth = 80; // Approximate card width including margin
        const scrollPosition = selectedIndex * cardWidth - container.clientWidth / 2;
        container.scrollTo({
          left: Math.max(0, scrollPosition),
          behavior: 'smooth'
        });
      }
    }
  }, [selectedCard, cards]);

  const handleCardClick = (card: Card) => {
    if (!isMyTurn || isAnimating) return;
    
    // Toggle selection
    if (selectedCard?.id === card.id) {
      onCardSelect(null as any); // Deselect
    } else {
      onCardSelect(card);
      
      // Add scale animation for feedback
      const cardElement = cardRefs.current.get(card.id);
      if (cardElement) {
        scaleCard(cardElement);
      }
    }
  };

  const handleCardDoubleClick = async (card: Card) => {
    if (!isMyTurn || !isCardPlayableInHand(card) || isAnimating) return;
    
    const cardElement = cardRefs.current.get(card.id);
    const discardElement = discardPileRef?.current;
    
    if (cardElement && discardElement && onCardPlay) {
      // Add to animating set
      setAnimatingCards(prev => new Set(prev).add(card.id));
      
      try {
        // Trigger play animation
        await playCard(cardElement, discardElement);
        
        // Call the play handler
        onCardPlay(card);
      } finally {
        // Remove from animating set
        setAnimatingCards(prev => {
          const newSet = new Set(prev);
          newSet.delete(card.id);
          return newSet;
        });
      }
    }
  };

  const setCardRef = (cardId: string, element: HTMLElement | null) => {
    if (element) {
      cardRefs.current.set(cardId, element);
    } else {
      cardRefs.current.delete(cardId);
    }
  };

  // Check if card is playable
  const isCardPlayableInHand = (card: Card): boolean => {
    if (!topCard) return true; // If no top card, any card is playable (game start)
    return playableCards.some(playableCard => playableCard.id === card.id) ||
           isCardPlayable(card, topCard, currentColor);
  };

  if (cards.length === 0) {
    return (
      <div className={`bg-reddit-card rounded-lg p-6 shadow-lg ${className}`}>
        <div className="text-center py-8">
          <div className="text-6xl mb-4">🎉</div>
          <h3 className="text-xl font-bold text-reddit-orange mb-2">No Cards!</h3>
          <p className="text-game-text-muted">You've played all your cards!</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-reddit-card rounded-lg shadow-lg ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-reddit-orange">
            Your Cards ({cards.length})
          </h3>
          
          {/* Turn Status */}
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${
            isMyTurn 
              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
              : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
          }`}>
            {isMyTurn ? 'Your Turn' : 'Waiting...'}
          </div>
        </div>

        {/* Playable Cards Count */}
        {isMyTurn && (
          <div className="mt-2 text-sm text-game-text-muted">
            {playableCards.length > 0 
              ? `${playableCards.length} playable card${playableCards.length !== 1 ? 's' : ''}`
              : 'No playable cards - draw from pile'
            }
          </div>
        )}
      </div>

      {/* Cards Container */}
      <div className="p-4">
        {/* Desktop Grid Layout */}
        <div className="hidden md:block">
          <div className="grid grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-3">
            {cards.map((card, index) => (
              <div
                key={card.id}
                ref={(el) => setCardRef(card.id, el)}
              >
                <CardComponent
                  card={card}
                  isSelected={selectedCard?.id === card.id}
                  isPlayable={isCardPlayableInHand(card)}
                  onClick={() => handleCardClick(card)}
                  onDoubleClick={() => handleCardDoubleClick(card)}
                  disabled={!isMyTurn}
                  index={index}
                  animationClass={animatingCards.has(card.id) ? 'animate-card-play' : ''}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Mobile Horizontal Scroll Layout */}
        <div className="md:hidden relative">
          {/* Scroll Hint */}
          {showScrollHint && (
            <div className="absolute top-2 right-2 z-30 bg-black/70 text-white text-xs px-2 py-1 rounded-full animate-bounce">
              Swipe ↔
            </div>
          )}

          <div 
            ref={scrollContainerRef}
            className="flex space-x-2 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200"
            style={{
              scrollbarWidth: 'thin',
              scrollSnapType: 'x mandatory',
              touchAction: 'pan-x' // Allow horizontal scrolling only
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {cards.map((card, index) => (
              <div 
                key={card.id} 
                style={{ scrollSnapAlign: 'start' }}
                ref={(el) => setCardRef(card.id, el)}
              >
                <CardComponent
                  card={card}
                  isSelected={selectedCard?.id === card.id}
                  isPlayable={isCardPlayableInHand(card)}
                  onClick={() => handleCardClick(card)}
                  onDoubleClick={() => handleCardDoubleClick(card)}
                  disabled={!isMyTurn}
                  index={index}
                  animationClass={animatingCards.has(card.id) ? 'animate-card-play' : ''}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Selection Info */}
        {selectedCard && (
          <div className="mt-4 p-3 bg-reddit-orange/10 border border-reddit-orange/20 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-reddit-orange">
                  Selected: {getCardDisplayName(selectedCard)}
                </span>
                {isCardPlayableInHand(selectedCard) ? (
                  <div className="text-xs text-green-600 dark:text-green-400 mt-1">
                    ✓ This card can be played
                  </div>
                ) : (
                  <div className="text-xs text-red-600 dark:text-red-400 mt-1">
                    ✗ This card cannot be played
                  </div>
                )}
              </div>
              
              <button
                onClick={() => onCardSelect(null as any)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                aria-label="Deselect card"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Touch Instructions */}
        <div className="mt-4 text-center text-xs text-game-text-muted md:hidden">
          Tap to select • Double-tap to play • Swipe left/right to navigate cards
        </div>
      </div>
    </div>
  );
};
