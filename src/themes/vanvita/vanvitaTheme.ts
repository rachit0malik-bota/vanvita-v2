import {defineTheme} from '@astryxdesign/core/theme';
import {chocolateTheme} from '@astryxdesign/theme-chocolate';

/**
 * Teacher-portal theme. Colour roles map to the homepage palette in
 * `src/app/globals.css` — sand, chocolate, burgundy, and rose — with no
 * extra hues added.
 */
export const vanvitaTheme = defineTheme({
  name: 'vanvita',
  extends: chocolateTheme,
  typography: {
    body: {
      family: 'var(--font-instrument-sans)',
      fallbacks: '-apple-system, BlinkMacSystemFont, sans-serif',
    },
    heading: {
      family: 'var(--font-marcellus)',
      fallbacks: 'Georgia, serif',
    },
    code: {
      family: 'var(--font-jetbrains-mono)',
      fallbacks: 'ui-monospace, SFMono-Regular, monospace',
    },
  },
  tokens: {
    '--color-accent': ['#752D43', '#E8508A'],
    '--color-accent-muted': ['#FBF0F2', '#752D4333'],
    '--color-neutral': ['#3B23140F', '#F2EAE51A'],
    '--color-background-surface': ['#FBF8F5', '#3B2314'],
    '--color-background-body': ['#F2EAE5', '#2A170C'],
    '--color-overlay': ['#3B231480', '#2A170CCC'],
    '--color-overlay-hover': ['#3B23140D', '#F2EAE50D'],
    '--color-overlay-pressed': ['#3B23141A', '#F2EAE51A'],
    '--color-background-muted': ['#E8E0D7', '#3B2314'],

    '--color-text-primary': ['#3B2314', '#F2EAE5'],
    '--color-text-secondary': ['#6E5343', '#C4B6A6'],
    '--color-text-disabled': ['#C4B6A6', '#6E5343'],
    '--color-text-accent': ['#752D43', '#E8508A'],
    '--color-on-dark': '#F2EAE5',
    '--color-on-light': '#3B2314',
    '--color-on-accent': ['#FFFFFF', '#2A170C'],
    '--color-on-warning': ['#3B2314', '#2A170C'],

    '--color-icon-accent': ['#752D43', '#E8508A'],
    '--color-icon-primary': ['#3B2314', '#F2EAE5'],
    '--color-icon-secondary': ['#6E5343', '#C4B6A6'],
    '--color-icon-disabled': ['#C4B6A6', '#6E5343'],

    '--color-background-card': ['#FAF6F3', '#3B2314'],
    '--color-background-popover': ['#FBF8F5', '#3B2314'],
    '--color-background-inverted': ['#3B2314', '#F2EAE5'],

    '--color-border': ['#D8CEC4', '#6E5343'],
    '--color-border-emphasized': ['#C4B6A6', '#C4B6A6'],
    '--color-border-control': ['#C4B6A6', '#C4B6A6'],

    '--color-skeleton': ['#D8CEC4', '#6E5343'],
    '--color-track': ['#D8CEC4', '#6E5343'],
    '--color-shadow': ['#3B23141A', '#2A170C4D'],
    '--color-tint-hover': ['#3B2314', '#F2EAE5'],

    '--color-background-gray': ['#C4B6A633', '#6E534333'],
    '--color-border-gray': ['#C4B6A6', '#C4B6A6'],
    '--color-icon-gray': ['#6E5343', '#C4B6A6'],
    '--color-text-gray': ['#3B2314', '#F2EAE5'],

    '--color-background-pink': ['#F5CBD3', '#752D4333'],
    '--color-border-pink': ['#E8508A', '#E8899D'],
    '--color-icon-pink': ['#DC7188', '#E8508A'],
    '--color-text-pink': ['#752D43', '#F5CBD3'],

    '--color-background-red': ['#F5CBD3', '#752D4333'],
    '--color-border-red': ['#752D43', '#E8508A'],
    '--color-icon-red': ['#752D43', '#E8508A'],
    '--color-text-red': ['#5A1E31', '#F5CBD3'],

    '--color-error': ['#752D43', '#E8508A'],
    '--color-error-muted': ['#FBF0F2', '#752D4333'],
    '--color-on-error': ['#FFFFFF', '#2A170C'],
    '--color-text-error': ['#5A1E31', '#F5CBD3'],
    '--color-icon-error': ['#752D43', '#E8508A'],
    '--color-border-error': ['#752D43', '#E8508A'],
    '--color-on-error-muted': ['#5A1E31', '#F5CBD3'],

    '--focus-outline-color': '#752D43',

    '--shadow-low': '0 2px 4px #3B23140D, 0 4px 8px #3B23141A',
    '--shadow-med': '0 2px 4px #3B23140D, 0 4px 12px #3B23141A',
    '--shadow-high': '0 4px 6px #3B23141A, 0 12px 24px #3B231426',
    '--shadow-inset-hover': 'inset 0px 0px 0px 2px #752D4330',
    '--shadow-inset-selected': 'inset 0px 0px 0px 2px #752D4350',
    '--shadow-inset-error': 'inset 0px 0px 0px 2px #752D4350',
  },
  components: {
    card: {
      'variant:blue': {
        '--color-text-accent': 'light-dark(#752D43, #E8508A)',
        '--color-text-secondary': 'light-dark(#6E5343, #C4B6A6)',
      },
      'variant:cyan': {
        '--color-text-accent': 'light-dark(#752D43, #E8508A)',
      },
      'variant:pink': {
        '--color-text-accent': 'light-dark(#752D43, #E8508A)',
      },
      'variant:purple': {
        '--color-text-accent': 'light-dark(#752D43, #E8508A)',
        '--color-text-secondary': 'light-dark(#6E5343, #C4B6A6)',
      },
      'variant:red': {
        '--color-text-accent': 'light-dark(#752D43, #E8508A)',
        '--color-text-secondary': 'light-dark(#6E5343, #C4B6A6)',
      },
      'variant:teal': {
        '--color-text-accent': 'light-dark(#752D43, #E8508A)',
        '--color-text-secondary': 'light-dark(#6E5343, #C4B6A6)',
      },
      'variant:green': {
        '--color-text-secondary': 'light-dark(#6E5343, #C4B6A6)',
      },
      'variant:yellow': {
        '--color-text-secondary': 'light-dark(#6E5343, #C4B6A6)',
      },
    },
  },
});
