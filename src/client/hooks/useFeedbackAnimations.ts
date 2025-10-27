import { useCallback, useRef } from 'react';

export interface FeedbackAnimationConfig {
  duration?: number;
  message?: string;
  type?: 'error' | 'success' | 'warning' | 'info';
}

export interface UseFeedbackAnimationsReturn {
  shakeError: (element: HTMLElement, config?: FeedbackAnimationConfig) => Promise<void>;
  celebrateWin: (element: HTMLElement, config?: FeedbackAnimationConfig) => Promise<void>;
  showToast: (message: string, config?: FeedbackAnimationConfig) => Promise<void>;
  showLoadingState: (element: HTMLElement, isLoading: boolean) => void;
  bounceSuccess: (element: HTMLElement, config?: FeedbackAnimationConfig) => Promise<void>;
  createConfetti: () => void;
  isAnimating: boolean;
}

export const useFeedbackAnimations = (): UseFeedbackAnimationsReturn => {
  const animatingRef = useRef(false);

  const setAnimating = useCallback((value: boolean) => {
    animatingRef.current = value;
  }, []);

  const shakeError = useCallback(async (
    element: HTMLElement, 
    config: FeedbackAnimationConfig = {}
  ): Promise<void> => {
    if (animatingRef.current) return;
    
    setAnimating(true);
    
    return new Promise((resolve) => {
      // Add error styling
      const originalBorder = element.style.border;
      element.style.border = '2px solid #ef4444';
      
      // Add shake animation
      element.classList.add('animate-error-shake');
      
      // Show error message if provided
      if (config.message) {
        showToast(config.message, { type: 'error', ...config });
      }
      
      const handleAnimationEnd = () => {
        element.classList.remove('animate-error-shake');
        element.style.border = originalBorder;
        element.removeEventListener('animationend', handleAnimationEnd);
        setAnimating(false);
        resolve();
      };
      
      element.addEventListener('animationend', handleAnimationEnd);
    });
  }, []);

  const celebrateWin = useCallback(async (
    element: HTMLElement, 
    config: FeedbackAnimationConfig = {}
  ): Promise<void> => {
    if (animatingRef.current) return;
    
    setAnimating(true);
    
    return new Promise((resolve) => {
      // Add celebration animation
      element.classList.add('animate-win-celebration');
      
      // Create confetti effect
      createConfetti();
      
      // Show success message if provided
      if (config.message) {
        showToast(config.message, { type: 'success', ...config });
      }
      
      const handleAnimationEnd = () => {
        element.classList.remove('animate-win-celebration');
        element.removeEventListener('animationend', handleAnimationEnd);
        setAnimating(false);
        resolve();
      };
      
      element.addEventListener('animationend', handleAnimationEnd);
    });
  }, []);

  const bounceSuccess = useCallback(async (
    element: HTMLElement, 
    _config: FeedbackAnimationConfig = {}
  ): Promise<void> => {
    if (animatingRef.current) return;
    
    setAnimating(true);
    
    return new Promise((resolve) => {
      // Add bounce animation
      element.classList.add('animate-bounce-custom');
      
      const handleAnimationEnd = () => {
        element.classList.remove('animate-bounce-custom');
        element.removeEventListener('animationend', handleAnimationEnd);
        setAnimating(false);
        resolve();
      };
      
      element.addEventListener('animationend', handleAnimationEnd);
    });
  }, []);

  const showToast = useCallback(async (
    message: string, 
    config: FeedbackAnimationConfig = {}
  ): Promise<void> => {
    const { type = 'info', duration = 3000 } = config;
    
    return new Promise((resolve) => {
      // Create toast element
      const toast = document.createElement('div');
      toast.className = `fixed top-4 right-4 px-4 py-3 rounded-lg font-medium text-white z-50 max-w-sm animate-slide-in-top ${
        type === 'error' ? 'bg-red-500' :
        type === 'success' ? 'bg-green-500' :
        type === 'warning' ? 'bg-yellow-500' :
        'bg-blue-500'
      }`;
      
      // Add icon based on type
      const icon = 
        type === 'error' ? '❌' :
        type === 'success' ? '✅' :
        type === 'warning' ? '⚠️' :
        'ℹ️';
      
      toast.innerHTML = `
        <div class="flex items-center space-x-2">
          <span class="text-lg">${icon}</span>
          <span class="text-sm">${message ?? 'Notification'}</span>
        </div>
      `;
      
      document.body.appendChild(toast);
      
      // Auto-remove after duration
      setTimeout(() => {
        toast.classList.remove('animate-slide-in-top');
        toast.classList.add('animate-slide-out-top');
        
        setTimeout(() => {
          if (document.body.contains(toast)) {
            document.body.removeChild(toast);
          }
          resolve();
        }, 300);
      }, duration);
    });
  }, []);

  const showLoadingState = useCallback((element: HTMLElement, isLoading: boolean) => {
    if (isLoading) {
      element.classList.add('animate-pulse-custom');
      element.style.pointerEvents = 'none';
      element.style.opacity = '0.7';
    } else {
      element.classList.remove('animate-pulse-custom');
      element.style.pointerEvents = '';
      element.style.opacity = '';
    }
  }, []);

  const createConfetti = useCallback(() => {
    const colors = ['#ff4500', '#0079d3', '#e53e3e', '#3182ce', '#38a169', '#d69e2e'];
    const confettiCount = 50;
    
    for (let i = 0; i < confettiCount; i++) {
      const confetti = document.createElement('div');
      confetti.className = 'fixed pointer-events-none z-50 animate-confetti';
      confetti.style.left = Math.random() * 100 + 'vw';
      confetti.style.top = '-10px';
      confetti.style.width = '8px';
      confetti.style.height = '8px';
      confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)] ?? '#ff4500';
      confetti.style.borderRadius = '50%';
      confetti.style.animationDelay = Math.random() * 2 + 's';
      confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
      
      document.body.appendChild(confetti);
      
      // Remove after animation
      setTimeout(() => {
        if (document.body.contains(confetti)) {
          document.body.removeChild(confetti);
        }
      }, 5000);
    }
  }, []);

  return {
    shakeError,
    celebrateWin,
    showToast,
    showLoadingState,
    bounceSuccess,
    createConfetti,
    isAnimating: animatingRef.current
  };
};
