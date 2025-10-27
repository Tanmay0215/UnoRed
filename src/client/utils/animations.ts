/**
 * Animation utilities for UNO game components
 * Provides functions to trigger and manage card animations
 */

export interface AnimationConfig {
  duration?: number;
  easing?: string;
  delay?: number;
}

export interface CardPosition {
  x: number;
  y: number;
  rotation?: number;
  scale?: number;
}

/**
 * Animate a card from hand to discard pile
 */
export const animateCardPlay = (
  cardElement: HTMLElement,
  targetElement: HTMLElement,
  config: AnimationConfig = {}
): Promise<void> => {
  return new Promise((resolve) => {
    const { duration = 600, easing = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)', delay = 0 } = config;

    // Get positions
    const cardRect = cardElement.getBoundingClientRect();
    const targetRect = targetElement.getBoundingClientRect();

    // Calculate movement
    const deltaX = targetRect.left + targetRect.width / 2 - (cardRect.left + cardRect.width / 2);
    const deltaY = targetRect.top + targetRect.height / 2 - (cardRect.top + cardRect.height / 2);

    // Create animation keyframes
    const keyframes = [
      {
        transform: 'translate(0, 0) scale(1) rotate(0deg)',
        zIndex: '1',
        opacity: '1'
      },
      {
        transform: `translate(${deltaX * 0.3}px, ${deltaY * 0.3}px) scale(1.1) rotate(5deg)`,
        zIndex: '100',
        opacity: '1',
        offset: 0.3
      },
      {
        transform: `translate(${deltaX * 0.7}px, ${deltaY * 0.7}px) scale(1.05) rotate(-2deg)`,
        zIndex: '100',
        opacity: '1',
        offset: 0.7
      },
      {
        transform: `translate(${deltaX}px, ${deltaY}px) scale(1) rotate(0deg)`,
        zIndex: '100',
        opacity: '0.8'
      }
    ];

    // Apply animation
    const animation = cardElement.animate(keyframes, {
      duration,
      easing,
      delay,
      fill: 'forwards'
    });

    animation.onfinish = () => {
      // Reset styles
      cardElement.style.transform = '';
      cardElement.style.zIndex = '';
      cardElement.style.opacity = '';
      resolve();
    };
  });
};

/**
 * Animate card draw from pile to hand
 */
export const animateCardDraw = (
  sourceElement: HTMLElement,
  targetElement: HTMLElement,
  config: AnimationConfig = {}
): Promise<void> => {
  return new Promise((resolve) => {
    const { duration = 500, easing = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)', delay = 0 } = config;

    // Get positions
    const sourceRect = sourceElement.getBoundingClientRect();
    const targetRect = targetElement.getBoundingClientRect();

    // Calculate movement (reverse of card play)
    const deltaX = targetRect.left + targetRect.width / 2 - (sourceRect.left + sourceRect.width / 2);
    const deltaY = targetRect.top + targetRect.height / 2 - (sourceRect.top + sourceRect.height / 2);

    // Create a temporary card element for animation
    const tempCard = document.createElement('div');
    tempCard.className = 'fixed pointer-events-none z-50 w-20 h-28 bg-gray-800 rounded-lg border-2 border-gray-600';
    tempCard.style.left = `${sourceRect.left}px`;
    tempCard.style.top = `${sourceRect.top}px`;
    
    // Add UNO back pattern
    tempCard.innerHTML = `
      <div class="flex flex-col items-center justify-center h-full text-white">
        <div class="text-sm font-bold mb-1">UNO</div>
        <div class="flex space-x-1">
          <div class="w-1.5 h-1.5 bg-uno-red rounded-full"></div>
          <div class="w-1.5 h-1.5 bg-uno-blue rounded-full"></div>
          <div class="w-1.5 h-1.5 bg-uno-green rounded-full"></div>
          <div class="w-1.5 h-1.5 bg-uno-yellow rounded-full"></div>
        </div>
      </div>
    `;

    document.body.appendChild(tempCard);

    // Animation keyframes
    const keyframes = [
      {
        transform: 'translate(0, 0) scale(1) rotate(0deg)',
        opacity: '1'
      },
      {
        transform: `translate(${deltaX * 0.2}px, ${deltaY * 0.2}px) scale(1.05) rotate(-3deg)`,
        opacity: '1',
        offset: 0.2
      },
      {
        transform: `translate(${deltaX * 0.8}px, ${deltaY * 0.8}px) scale(1.1) rotate(2deg)`,
        opacity: '1',
        offset: 0.8
      },
      {
        transform: `translate(${deltaX}px, ${deltaY}px) scale(1) rotate(0deg)`,
        opacity: '0'
      }
    ];

    // Apply animation
    const animation = tempCard.animate(keyframes, {
      duration,
      easing,
      delay,
      fill: 'forwards'
    });

    animation.onfinish = () => {
      document.body.removeChild(tempCard);
      resolve();
    };
  });
};

/**
 * Animate card flip effect
 */
export const animateCardFlip = (
  cardElement: HTMLElement,
  config: AnimationConfig = {}
): Promise<void> => {
  return new Promise((resolve) => {
    const { duration = 400, easing = 'ease-in-out', delay = 0 } = config;

    const keyframes = [
      { transform: 'rotateY(0deg)', opacity: '1' },
      { transform: 'rotateY(90deg)', opacity: '0.7', offset: 0.5 },
      { transform: 'rotateY(0deg)', opacity: '1' }
    ];

    const animation = cardElement.animate(keyframes, {
      duration,
      easing,
      delay,
      fill: 'none'
    });

    animation.onfinish = () => resolve();
  });
};

/**
 * Animate card scale effect for emphasis
 */
export const animateCardScale = (
  cardElement: HTMLElement,
  config: AnimationConfig & { scale?: number } = {}
): Promise<void> => {
  return new Promise((resolve) => {
    const { duration = 300, easing = 'ease-out', delay = 0, scale = 1.1 } = config;

    const keyframes = [
      { transform: 'scale(1)' },
      { transform: `scale(${scale})` },
      { transform: 'scale(1)' }
    ];

    const animation = cardElement.animate(keyframes, {
      duration,
      easing,
      delay,
      fill: 'none'
    });

    animation.onfinish = () => resolve();
  });
};

/**
 * Animate multiple cards being drawn in sequence
 */
export const animateMultipleCardDraw = async (
  sourceElement: HTMLElement,
  targetElements: HTMLElement[],
  config: AnimationConfig & { staggerDelay?: number } = {}
): Promise<void> => {
  const { staggerDelay = 150 } = config;
  
  const promises = targetElements.map((target, index) => 
    animateCardDraw(sourceElement, target, {
      ...config,
      delay: (config.delay || 0) + (index * staggerDelay)
    })
  );

  await Promise.all(promises);
};

/**
 * Get element position relative to viewport
 */
export const getElementPosition = (element: HTMLElement): CardPosition => {
  const rect = element.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2
  };
};

/**
 * Create a floating animation effect
 */
export const animateFloat = (
  element: HTMLElement,
  config: AnimationConfig & { amplitude?: number } = {}
): Animation => {
  const { duration = 2000, amplitude = 5 } = config;

  const keyframes = [
    { transform: `translateY(0px)` },
    { transform: `translateY(-${amplitude}px)` },
    { transform: `translateY(0px)` }
  ];

  return element.animate(keyframes, {
    duration,
    iterations: Infinity,
    easing: 'ease-in-out'
  });
};

/**
 * Animate card entrance (for newly drawn cards)
 */
export const animateCardEntrance = (
  cardElement: HTMLElement,
  config: AnimationConfig = {}
): Promise<void> => {
  return new Promise((resolve) => {
    const { duration = 400, easing = 'cubic-bezier(0.34, 1.56, 0.64, 1)', delay = 0 } = config;

    const keyframes = [
      { 
        transform: 'scale(0) rotate(180deg)', 
        opacity: '0' 
      },
      { 
        transform: 'scale(1.1) rotate(-5deg)', 
        opacity: '1',
        offset: 0.7
      },
      { 
        transform: 'scale(1) rotate(0deg)', 
        opacity: '1' 
      }
    ];

    const animation = cardElement.animate(keyframes, {
      duration,
      easing,
      delay,
      fill: 'none'
    });

    animation.onfinish = () => resolve();
  });
};
