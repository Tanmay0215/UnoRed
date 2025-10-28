import { useCallback, useRef } from 'react';
import { UnoColor } from '../../shared/types/api';

export interface UseTurnAnimationsReturn {
  highlightPlayer: (playerElement: HTMLElement) => Promise<void>;
  animateDirectionChange: (directionElement: HTMLElement) => Promise<void>;
  animateColorChange: (colorElement: HTMLElement, newColor: UnoColor) => Promise<void>;
  showTurnIndicator: (element: HTMLElement, playerName: string) => Promise<void>;
  isAnimating: boolean;
}

export const useTurnAnimations = (): UseTurnAnimationsReturn => {
  const animatingRef = useRef(false);

  const setAnimating = useCallback((value: boolean) => {
    animatingRef.current = value;
  }, []);

  const highlightPlayer = useCallback(async (playerElement: HTMLElement): Promise<void> => {
    if (animatingRef.current) return;
    
    setAnimating(true);
    
    return new Promise((resolve) => {
      // Add highlight class
      playerElement.classList.add('animate-player-highlight');
      
      // Remove class after animation
      const handleAnimationEnd = () => {
        playerElement.classList.remove('animate-player-highlight');
        playerElement.removeEventListener('animationend', handleAnimationEnd);
        setAnimating(false);
        resolve();
      };
      
      playerElement.addEventListener('animationend', handleAnimationEnd);
    });
  }, []);

  const animateDirectionChange = useCallback(async (directionElement: HTMLElement): Promise<void> => {
    if (animatingRef.current) return;
    
    setAnimating(true);
    
    return new Promise((resolve) => {
      // Add direction change animation
      directionElement.classList.add('animate-direction-change');
      
      const handleAnimationEnd = () => {
        directionElement.classList.remove('animate-direction-change');
        directionElement.removeEventListener('animationend', handleAnimationEnd);
        setAnimating(false);
        resolve();
      };
      
      directionElement.addEventListener('animationend', handleAnimationEnd);
    });
  }, []);

  const animateColorChange = useCallback(async (
    colorElement: HTMLElement, 
    newColor: UnoColor
  ): Promise<void> => {
    if (animatingRef.current) return;
    
    setAnimating(true);
    
    return new Promise((resolve) => {
      // Store original classes (for potential future use)
      // const originalClasses = colorElement.className;
      
      // Add color change animation
      colorElement.classList.add('animate-color-change');
      
      // Update color classes after half the animation
      setTimeout(() => {
        // Remove old color classes
        colorElement.classList.remove('bg-uno-red', 'bg-uno-blue', 'bg-uno-green', 'bg-uno-yellow');
        
        // Add new color class
        const colorClass = 
          newColor === 'red' ? 'bg-uno-red' :
          newColor === 'blue' ? 'bg-uno-blue' :
          newColor === 'green' ? 'bg-uno-green' :
          'bg-uno-yellow';
        
        colorElement.classList.add(colorClass);
      }, 300); // Half of animation duration
      
      const handleAnimationEnd = () => {
        colorElement.classList.remove('animate-color-change');
        colorElement.removeEventListener('animationend', handleAnimationEnd);
        setAnimating(false);
        resolve();
      };
      
      colorElement.addEventListener('animationend', handleAnimationEnd);
    });
  }, []);

  const showTurnIndicator = useCallback(async (
    _element: HTMLElement, 
    playerName: string
  ): Promise<void> => {
    if (animatingRef.current) return;
    
    setAnimating(true);
    
    return new Promise((resolve) => {
      // Create turn indicator element
      const indicator = document.createElement('div');
      indicator.className = 'fixed top-4 left-1/2 transform -translate-x-1/2 bg-reddit-orange text-white px-4 py-2 rounded-lg font-bold z-50 animate-fade-in-out';
      indicator.textContent = `${playerName}'s Turn`;
      
      document.body.appendChild(indicator);
      
      // Remove after animation
      setTimeout(() => {
        if (document.body.contains(indicator)) {
          document.body.removeChild(indicator);
        }
        setAnimating(false);
        resolve();
      }, 1000);
    });
  }, []);

  return {
    highlightPlayer,
    animateDirectionChange,
    animateColorChange,
    showTurnIndicator,
    isAnimating: animatingRef.current
  };
};
