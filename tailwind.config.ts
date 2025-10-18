import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)']
      },
      colors: {
        glass: {
          surface: 'rgba(255,255,255,0.08)',
          border: 'rgba(255,255,255,0.1)'
        },
        accent: {
          DEFAULT: '#7dd3fc',
          soft: 'rgba(125,211,252,0.35)'
        }
      },
      boxShadow: {
        glass: '0 18px 48px rgba(15, 23, 42, 0.25)'
      },
      backgroundImage: {
        aurora:
          'radial-gradient(circle at 10% 20%, rgba(125,211,252,0.28), transparent 50%), radial-gradient(circle at 90% 10%, rgba(244,114,182,0.18), transparent 52%), radial-gradient(circle at 50% 100%, rgba(56,189,248,0.15), transparent 55%)'
      },
      keyframes: {
        glassPulse: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(125,211,252,0.45)' },
          '50%': { boxShadow: '0 0 0 10px rgba(125,211,252,0)' }
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-1deg)' },
          '50%': { transform: 'rotate(1deg)' }
        }
      },
      animation: {
        glassPulse: 'glassPulse 1.4s ease-out',
        wiggle: 'wiggle 0.6s ease-in-out'
      }
    }
  },
  plugins: []
};

export default config;
