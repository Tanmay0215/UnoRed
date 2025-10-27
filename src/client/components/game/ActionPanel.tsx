import React, { useState, useRef } from 'react';
import { Card, UnoColor } from '../../../shared/types/api';
import { getCardDisplayName } from '../../../shared/utils/gameUtils';
import { useFeedbackAnimations } from '../../hooks/useFeedbackAnimations';
import { LoadingSpinner } from '../ui/LoadingSpinner';


interface ActionPanelProps {
  selectedCard?: Card | null;
  isMyTurn: boolean;
  isLoading: boolean;
  playerHandCount: number;
  hasCalledUno: boolean;
  canDrawCard: boolean;
  onPlayCard: (card: Card, selectedColor?: UnoColor) => void;
  onDrawCard: () => void;
  onCallUno: () => void;
  onError?: (message: string) => void;
  onSuccess?: (message: string) => void;
  className?: string;
}

interface ColorPickerModalProps {
  isOpen: boolean;
  onSelectColor: (color: UnoColor) => void;
  onClose: () => void;
}

const ColorPickerModal: React.FC<ColorPickerModalProps> = ({
  isOpen,
  onSelectColor,
  onClose
}) => {
  if (!isOpen) return null;

  const colorOptions = [
    { color: 'red' as UnoColor, label: 'Red', bgClass: 'bg-uno-red', hoverClass: 'hover:bg-red-600' },
    { color: 'blue' as UnoColor, label: 'Blue', bgClass: 'bg-uno-blue', hoverClass: 'hover:bg-blue-600' },
    { color: 'green' as UnoColor, label: 'Green', bgClass: 'bg-uno-green', hoverClass: 'hover:bg-green-600' },
    { color: 'yellow' as UnoColor, label: 'Yellow', bgClass: 'bg-uno-yellow', hoverClass: 'hover:bg-yellow-600' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div 
        className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 shadow-xl max-w-sm w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-4 text-center">
          Choose a Color
        </h3>
        
        <div className="grid grid-cols-2 gap-3">
          {colorOptions.map(({ color, label, bgClass, hoverClass }) => (
            <button
              key={color}
              onClick={() => onSelectColor(color)}
              className={`${bgClass} ${hoverClass} text-white font-bold py-4 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white touch-target`}
              style={{ minHeight: '44px' }}
              aria-label={`Select ${label} color`}
            >
              {label}
            </button>
          ))}
        </div>
        
        <button
          onClick={onClose}
          className="w-full mt-4 bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-200 touch-target active:scale-95"
          style={{ minHeight: '44px' }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export const ActionPanel: React.FC<ActionPanelProps> = ({
  selectedCard,
  isMyTurn,
  isLoading,
  playerHandCount,
  hasCalledUno,
  canDrawCard,
  onPlayCard,
  onDrawCard,
  onCallUno,
  onError,
  onSuccess,
  className = ''
}) => {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const { shakeError, bounceSuccess } = useFeedbackAnimations();
  const playButtonRef = useRef<HTMLButtonElement>(null);
  const drawButtonRef = useRef<HTMLButtonElement>(null);
  const unoButtonRef = useRef<HTMLButtonElement>(null);

  // Determine if UNO button should be shown
  const shouldShowUnoButton = playerHandCount === 2 && !hasCalledUno && isMyTurn;
  const needsUnoCall = playerHandCount === 1 && !hasCalledUno;

  // Determine if play card button should be enabled
  const canPlayCard = selectedCard && isMyTurn && !isLoading;
  const isWildCard = selectedCard?.type === 'wild' || selectedCard?.type === 'wild_draw4';

  const handlePlayCard = async () => {
    if (!selectedCard || !canPlayCard) {
      if (playButtonRef.current) {
        await shakeError(playButtonRef.current, { 
          message: selectedCard ? 'Cannot play this card right now' : 'Please select a card first' 
        });
      }
      onError?.(selectedCard ? 'Cannot play this card right now' : 'Please select a card first');
      return;
    }

    try {
      if (isWildCard) {
        setShowColorPicker(true);
      } else {
        onPlayCard(selectedCard);
        if (playButtonRef.current) {
          await bounceSuccess(playButtonRef.current);
        }
        onSuccess?.(`Played ${getCardDisplayName(selectedCard)}`);
      }
    } catch (error) {
      if (playButtonRef.current) {
        await shakeError(playButtonRef.current, { message: 'Failed to play card' });
      }
      onError?.('Failed to play card');
    }
  };

  const handleColorSelect = async (color: UnoColor) => {
    if (selectedCard) {
      try {
        onPlayCard(selectedCard, color);
        onSuccess?.(`Played ${getCardDisplayName(selectedCard)} - chose ${color}`);
      } catch (error) {
        onError?.('Failed to play card');
      }
    }
    setShowColorPicker(false);
  };

  const handleDrawCard = async () => {
    if (!canDrawCard || !isMyTurn || isLoading) {
      if (drawButtonRef.current) {
        await shakeError(drawButtonRef.current, { 
          message: !isMyTurn ? 'Not your turn' : 'Cannot draw card right now' 
        });
      }
      onError?.(!isMyTurn ? 'Not your turn' : 'Cannot draw card right now');
      return;
    }

    try {
      onDrawCard();
      if (drawButtonRef.current) {
        await bounceSuccess(drawButtonRef.current);
      }
      onSuccess?.('Drew a card');
    } catch (error) {
      if (drawButtonRef.current) {
        await shakeError(drawButtonRef.current, { message: 'Failed to draw card' });
      }
      onError?.('Failed to draw card');
    }
  };

  const handleCallUno = async () => {
    if (!shouldShowUnoButton || isLoading) {
      if (unoButtonRef.current) {
        await shakeError(unoButtonRef.current, { message: 'Cannot call UNO right now' });
      }
      onError?.('Cannot call UNO right now');
      return;
    }

    try {
      onCallUno();
      if (unoButtonRef.current) {
        await bounceSuccess(unoButtonRef.current);
      }
      onSuccess?.('UNO called!');
    } catch (error) {
      if (unoButtonRef.current) {
        await shakeError(unoButtonRef.current, { message: 'Failed to call UNO' });
      }
      onError?.('Failed to call UNO');
    }
  };

  return (
    <>
      <div className={`bg-reddit-card rounded-lg shadow-lg ${className}`}>
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-reddit-orange">
            Game Actions
          </h3>
          
          {/* Turn Status */}
          <div className="mt-2">
            {isMyTurn ? (
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                  Your turn - make a move!
                </span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Waiting for other players...
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 space-y-3 sm:space-y-4">
          
          {/* Play Card Button */}
          <button
            ref={playButtonRef}
            onClick={handlePlayCard}
            disabled={!canPlayCard}
            className={`w-full font-bold py-3 px-4 sm:py-4 sm:px-6 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 touch-target text-sm sm:text-base ${
              canPlayCard
                ? 'bg-reddit-orange hover:bg-reddit-orange-dark text-white transform hover:scale-105 shadow-lg active:scale-95'
                : 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
            }`}
            style={{ minHeight: '44px' }}
            aria-label={selectedCard ? `Play ${getCardDisplayName(selectedCard)}` : 'Play selected card'}
          >
            {isLoading ? (
              <>
                <LoadingSpinner size="sm" color="white" />
                <span>Playing...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h8m-9-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>
                  {selectedCard 
                    ? `Play ${getCardDisplayName(selectedCard)}${isWildCard ? ' (Choose Color)' : ''}` 
                    : 'Play Card'
                  }
                </span>
              </>
            )}
          </button>

          {/* Draw Card Button */}
          <button
            ref={drawButtonRef}
            onClick={handleDrawCard}
            disabled={!canDrawCard || !isMyTurn || isLoading}
            className={`w-full font-bold py-3 px-4 sm:py-4 sm:px-6 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 touch-target text-sm sm:text-base ${
              canDrawCard && isMyTurn && !isLoading
                ? 'bg-reddit-blue hover:bg-reddit-blue-dark text-white transform hover:scale-105 shadow-lg active:scale-95'
                : 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
            }`}
            style={{ minHeight: '44px' }}
            aria-label="Draw a card from the pile"
          >
            {isLoading ? (
              <>
                <LoadingSpinner size="sm" color="white" />
                <span>Drawing...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span>Draw Card</span>
              </>
            )}
          </button>

          {/* UNO Button */}
          {shouldShowUnoButton && (
            <button
              ref={unoButtonRef}
              onClick={handleCallUno}
              disabled={isLoading}
              className={`w-full font-bold py-3 px-4 sm:py-4 sm:px-6 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 animate-pulse touch-target text-sm sm:text-base ${
                !isLoading
                  ? 'bg-yellow-500 hover:bg-yellow-600 text-yellow-900 transform hover:scale-105 shadow-lg border-2 border-yellow-600 active:scale-95'
                  : 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
              }`}
              style={{ minHeight: '44px' }}
              aria-label="Call UNO - you have one card left!"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner size="sm" color="secondary" />
                  <span>Calling...</span>
                </>
              ) : (
                <>
                  <span className="text-2xl">🎯</span>
                  <span className="text-lg">UNO!</span>
                </>
              )}
            </button>
          )}

          {/* UNO Warning */}
          {needsUnoCall && (
            <div className="bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <span className="text-red-600 dark:text-red-400 text-xl">⚠️</span>
                <div>
                  <p className="text-red-800 dark:text-red-200 font-medium text-sm">
                    You forgot to call UNO!
                  </p>
                  <p className="text-red-600 dark:text-red-400 text-xs">
                    You may need to draw penalty cards.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Hints */}
        <div className="px-4 pb-4">
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Quick Tips:
            </h4>
            <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
              <li>• Select a card from your hand first</li>
              <li>• Wild cards let you choose the next color</li>
              <li>• Call UNO when you have 2 cards left</li>
              <li>• Draw if you can't play any cards</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Color Picker Modal */}
      <ColorPickerModal
        isOpen={showColorPicker}
        onSelectColor={handleColorSelect}
        onClose={() => setShowColorPicker(false)}
      />
    </>
  );
};
