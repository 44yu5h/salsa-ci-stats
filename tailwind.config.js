import { heroui } from '@heroui/theme';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Urbanist', 'system-ui', 'sans-serif'], // Alt: Quicksand, Outfit, Poppins, Jost, Mulish, Urbanist
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  darkMode: 'class',
  plugins: [
    heroui({
      themes: {
        light: {
          colors: {
            primary: { DEFAULT: '#2a2a33' },
            tint: {
              light: '#EEF1D9',
              dark: '#B7C17A',
              DEFAULT: '#D7ED74',
            },
          },
        },
        dark: {
          colors: {
            primary: { DEFAULT: '#e9e9ea' },
            tint: {
              light: '#2b2f17',
              DEFAULT: '#96a551',
            },
          },
        },
      },
    }),
  ],
};
