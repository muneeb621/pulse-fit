/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--canvas)',
        surface: 'var(--surface)',
        elevated: 'var(--elevated)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        line: 'var(--line)',
        brand: {
          DEFAULT: '#c8f751',
          50: '#f7ffe4',
          100: '#ecffc4',
          200: '#daff8f',
          300: '#c8f751',
          400: '#b6e63e',
          500: '#9ccb2f',
          600: '#7aa220',
          700: '#5c7b1c',
          800: '#4a611c',
          900: '#3e521c',
        },
        aqua: {
          DEFAULT: '#3de1b0',
          50: '#effef8',
          100: '#c9feee',
          200: '#94fbdf',
          300: '#56f0cb',
          400: '#3de1b0',
          500: '#14c697',
          600: '#06a07b',
          700: '#087f64',
          800: '#0a6551',
          900: '#0b5345',
        },
        violet: {
          DEFAULT: '#a78bfa',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
        },
        ember: {
          DEFAULT: '#fb923c',
          400: '#fb923c',
          500: '#f97316',
        },
        rose: {
          DEFAULT: '#f472b6',
          400: '#f472b6',
          500: '#ec4899',
        },
      },
      fontFamily: {
        display: ['Sora', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        glow: '0 0 50px -12px rgba(200, 247, 81, 0.45)',
        'glow-sm': '0 0 24px -8px rgba(200, 247, 81, 0.5)',
        lift: '0 24px 60px -24px rgba(0, 0, 0, 0.45)',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(120deg, #c8f751 0%, #3de1b0 100%)',
        'brand-gradient-soft': 'linear-gradient(120deg, rgba(200,247,81,.16), rgba(61,225,176,.12))',
        'hero-glow': 'radial-gradient(60% 60% at 50% 0%, rgba(200,247,81,.16) 0%, rgba(61,225,176,.06) 45%, transparent 75%)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(.9)', opacity: '0.7' },
          '70%': { transform: 'scale(1.3)', opacity: '0' },
          '100%': { transform: 'scale(1.3)', opacity: '0' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'marquee': {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 1.6s infinite',
        'pulse-ring': 'pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-up': 'fade-up .5s ease-out both',
        marquee: 'marquee 32s linear infinite',
      },
    },
  },
  plugins: [],
};
