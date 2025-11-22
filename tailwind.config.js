/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        mystic: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
          950: '#082f49',
        },
        accent: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        warm: {
          50: '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#eab308',
          600: '#ca8a04',
          700: '#a16207',
          800: '#854d0e',
          900: '#713f12',
        }
      },
      fontFamily: {
        'serif': ['Georgia', 'serif'],
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
          animation: {
            'card-flip': 'flip 0.6s ease-in-out',
            'float': 'float 3s ease-in-out infinite',
            'float-slow': 'float 6s ease-in-out infinite',
            'float-delayed': 'float 4s ease-in-out infinite 2s',
            'fade-in': 'fadeIn 0.5s ease-in-out',
            'fade-in-delayed': 'fadeIn 0.8s ease-in-out 0.5s both',
            'slide-up': 'slideUp 0.3s ease-out',
            'slide-up-delayed': 'slideUp 0.5s ease-out 0.3s both',
            'spin-slow': 'spin 20s linear infinite',
            'spin-reverse': 'spinReverse 15s linear infinite',
            'pulse-slow': 'pulse 3s ease-in-out infinite',
            'card-draw': 'cardDraw 0.8s ease-out forwards',
            'card-reveal': 'cardReveal 1s ease-out forwards',
            'shuffle': 'shuffle 0.5s ease-in-out infinite',
          },
      keyframes: {
        flip: {
          '0%': { transform: 'rotateY(0deg)' },
          '100%': { transform: 'rotateY(180deg)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
            spinReverse: {
              '0%': { transform: 'rotate(0deg)' },
              '100%': { transform: 'rotate(-360deg)' },
            },
            cardDraw: {
              '0%': { 
                transform: 'translateY(-100px) rotateY(180deg) scale(0.8)',
                opacity: '0'
              },
              '50%': {
                transform: 'translateY(0) rotateY(90deg) scale(1.1)',
                opacity: '0.8'
              },
              '100%': { 
                transform: 'translateY(0) rotateY(0deg) scale(1)',
                opacity: '1'
              },
            },
            cardReveal: {
              '0%': { 
                transform: 'scale(1) rotateY(0deg)',
                opacity: '1'
              },
              '50%': {
                transform: 'scale(1.05) rotateY(90deg)',
                opacity: '0.5'
              },
              '100%': { 
                transform: 'scale(1) rotateY(180deg)',
                opacity: '1'
              },
            },
            shuffle: {
              '0%, 100%': { transform: 'translateX(0) rotate(0deg)' },
              '25%': { transform: 'translateX(-10px) rotate(-5deg)' },
              '75%': { transform: 'translateX(10px) rotate(5deg)' },
            },
      },
    },
  },
  plugins: [],
}

