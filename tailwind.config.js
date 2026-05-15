/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        surface: {
          base: '#f7f6f3',
          card: '#ffffff',
          raised: '#f0efe9',
        },
        ink: {
          DEFAULT: '#1c1b18',
          secondary: '#6b6a65',
          muted: '#9e9d98',
        },
        sage: {
          50:  '#eef5f1',
          100: '#d6ebe0',
          200: '#afd8c1',
          300: '#7ebf9c',
          400: '#4d8b6e',
          500: '#3a7057',
          600: '#2e5944',
          700: '#244534',
          800: '#1b3427',
          900: '#13251b',
        },
        emotion: {
          calm:       '#5b8fa8',
          focused:    '#4d8b6e',
          tired:      '#c49a3c',
          anxious:    '#c46e3c',
          overwhelmed:'#a85470',
        },
        dark: {
          base:   '#18171a',
          card:   '#222029',
          raised: '#2a2831',
          border: 'rgba(232,230,225,0.07)',
        },
      },
      fontFamily: {
        sans: ['Outfit', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Consolas', 'monospace'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        card:    '0 2px 8px -2px rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.04)',
        'card-hover': '0 8px 24px -4px rgba(0,0,0,0.09), 0 0 0 1px rgba(0,0,0,0.04)',
        diffuse: '0 20px 60px -15px rgba(0,0,0,0.08)',
        inner:   'inset 0 1px 0 rgba(255,255,255,0.12)',
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.32, 0.72, 0, 1)',
        smooth: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-6px)' },
        },
        'pulse-ring': {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%':      { opacity: '0.15', transform: 'scale(1.08)' },
        },
      },
      animation: {
        shimmer:     'shimmer 2.4s linear infinite',
        float:       'float 5s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 2.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
