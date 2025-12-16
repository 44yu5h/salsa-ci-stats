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
            primary: {
              50: '#f5f5f7',
              100: '#eaeaef',
              200: '#d5d5df',
              300: '#bfbfcf',
              400: '#a9a9bf',
              500: '#9393af',
              600: '#7d7d9f',
              700: '#67678f',
              800: '#51517f',
              900: '#3b3b6f',
              DEFAULT: '#2a2a33',
            },
            tint: {
              50: '#f8fae6',
              100: '#f1f6cc',
              200: '#eaf1b3',
              300: '#e3ed99',
              400: '#d7ed74',
              500: '#b7c17a',
              600: '#a1a96b',
              700: '#7c7f52',
              800: '#585638',
              900: '#33331f',
              light: '#EEF1D9',
              dark: '#B7C17A',
              DEFAULT: '#D7ED74',
            },
          },
        },
        dark: {
          colors: {
            primary: {
              50: '#f5f5f7',
              100: '#eaeaef',
              200: '#d5d5df',
              300: '#bfbfcf',
              400: '#a9a9bf',
              500: '#9393af',
              600: '#7d7d9f',
              700: '#67678f',
              800: '#51517f',
              900: '#3b3b6f',
              DEFAULT: '#e9e9ea',
            },
            tint: {
              50: '#f3f4e7',
              100: '#e7e9cf',
              200: '#daddb7',
              300: '#ced29f',
              400: '#bfc77b',
              500: '#96a551',
              600: '#7d8a43',
              700: '#606a33',
              800: '#434a23',
              900: '#262a13',
              light: '#2b2f17',
              dark: '#96a551',
              DEFAULT: '#96a551',
            },
          },
        },
      },
    }),
  ],
};
