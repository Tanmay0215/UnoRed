/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/client/**/*.{js,ts,jsx,tsx}",
    "./src/client/index.html",
  ],
  theme: {
    extend: {
      colors: {
        // Reddit brand colors
        reddit: {
          orange: 'var(--reddit-orange)',
          blue: 'var(--reddit-blue)',
          dark: 'var(--reddit-dark)',
          light: 'var(--reddit-light)',
          gray: {
            100: 'var(--reddit-gray-100)',
            200: 'var(--reddit-gray-200)',
            300: 'var(--reddit-gray-300)',
            400: 'var(--reddit-gray-400)',
            500: 'var(--reddit-gray-500)',
            600: 'var(--reddit-gray-600)',
            700: 'var(--reddit-gray-700)',
            800: 'var(--reddit-gray-800)',
            900: 'var(--reddit-gray-900)',
          }
        },
        // UNO game colors
        uno: {
          red: {
            DEFAULT: 'var(--uno-red)',
            light: 'var(--uno-red-light)',
            dark: 'var(--uno-red-dark)',
          },
          blue: {
            DEFAULT: 'var(--uno-blue)',
            light: 'var(--uno-blue-light)',
            dark: 'var(--uno-blue-dark)',
          },
          green: {
            DEFAULT: 'var(--uno-green)',
            light: 'var(--uno-green-light)',
            dark: 'var(--uno-green-dark)',
          },
          yellow: {
            DEFAULT: 'var(--uno-yellow)',
            light: 'var(--uno-yellow-light)',
            dark: 'var(--uno-yellow-dark)',
          },
          black: 'var(--uno-black)',
          wild: 'var(--uno-wild)',
        },
        // Game UI colors
        game: {
          background: 'var(--game-background)',
          surface: 'var(--game-surface)',
          border: 'var(--game-border)',
          text: 'var(--game-text)',
          'text-muted': 'var(--game-text-muted)',
        }
      },
      fontFamily: {
        sans: ['Noto Sans', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', 'sans-serif'],
      },
      spacing: {
        'touch': 'var(--touch-target-min)',
      },
      aspectRatio: {
        'card': '5 / 7',
      },
      transitionDuration: {
        'fast': 'var(--transition-fast)',
        'normal': 'var(--transition-normal)',
        'slow': 'var(--transition-slow)',
      },
      animation: {
        'card-play': 'cardPlay 0.3s ease-out',
        'turn-highlight': 'turnHighlight 1s ease-out',
        'shake': 'shake 0.5s ease-in-out',
        'celebrate': 'celebrate 0.6s ease-in-out',
      },
      keyframes: {
        cardPlay: {
          '0%': { 
            transform: 'scale(1) rotate(0deg)', 
            zIndex: '1'
          },
          '50%': { 
            transform: 'scale(1.1) rotate(5deg)', 
            zIndex: '10'
          },
          '100%': { 
            transform: 'scale(1) rotate(0deg)', 
            zIndex: '1'
          }
        },
        turnHighlight: {
          '0%': { 
            boxShadow: '0 0 0 0 rgba(255, 69, 0, 0.7)'
          },
          '70%': { 
            boxShadow: '0 0 0 10px rgba(255, 69, 0, 0)'
          },
          '100%': { 
            boxShadow: '0 0 0 0 rgba(255, 69, 0, 0)'
          }
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-2px)' },
          '20%, 40%, 60%, 80%': { transform: 'translateX(2px)' }
        },
        celebrate: {
          '0%, 100%': { transform: 'scale(1) rotate(0deg)' },
          '25%': { transform: 'scale(1.1) rotate(5deg)' },
          '50%': { transform: 'scale(1.2) rotate(-5deg)' },
          '75%': { transform: 'scale(1.1) rotate(5deg)' }
        }
      }
    },
  },
  plugins: [],
};
