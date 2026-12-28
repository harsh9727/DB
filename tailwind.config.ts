import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        blush: {
          50: '#fff1f2',
          100: '#ffe4e6',
          200: '#fecdd3',
          300: '#fda4af',
          400: '#fb7185',
          500: '#f43f5e',
        },
        burgundy: {
          800: '#58111A',
          900: '#3D0A11',
          950: '#23040A',
          deep: '#24040A',
          rich: '#450B17',
          wine: '#5B1425',
          velvet: '#1B0307',
        },
        rose: {
          romantic: '#E25C80',
          glow: '#FF758F',
          petals: '#FF94A8',
        },
        champagne: {
          light: '#F8F1E5',
          DEFAULT: '#E6C687',
          gold: '#D4AF37',
          dark: '#B89230',
        },
        cream: {
          50: '#FFFDF9',
          100: '#FFF8F0',
          200: '#FDF2E3',
        }
      },
      fontFamily: {
        handwriting: ['var(--font-handwriting)', 'cursive', 'serif'],
        calligraphy: ['var(--font-calligraphy)', '"Playfair Display"', 'cursive', 'serif'],
        playfair: ['"Playfair Display"', 'Georgia', 'serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['system-ui', '-apple-system', 'sans-serif'],
      },
      animation: {
        'sparkle': 'sparkle 2.5s ease-in-out infinite',
      },
      keyframes: {
        sparkle: {
          '0%, 100%': { opacity: '0.3', transform: 'scale(0.8)' },
          '50%': { opacity: '1', transform: 'scale(1.2)' },
        }
      }
    },
  },
  plugins: [],
};
export default config;
