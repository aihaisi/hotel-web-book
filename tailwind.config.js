/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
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
        gold: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        ocean: {
          950: '#061a26',
          900: '#0b2b3e',
          850: '#0f3449',
          800: '#134158',
          700: '#1c556f',
        },
        sand: {
          50: '#faf9f6',
          100: '#f4f1ea',
          200: '#eae4d8',
          300: '#d9cfbd',
        },
        champagne: {
          200: '#efe3c4',
          300: '#e3cf9f',
          400: '#d4b87c',
          500: '#c5a35e',
          600: '#a98544',
          700: '#86672f',
        },
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', '"Songti SC"', 'STSong', 'SimSun', 'serif'],
        display: ['"Cormorant Garamond"', '"Noto Serif SC"', 'serif'],
        sans: ['Inter', '"PingFang SC"', '"Microsoft YaHei"', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        shell: '1360px',
      },
      boxShadow: {
        soft: '0 18px 50px -20px rgba(11, 43, 62, 0.16)',
        lift: '0 28px 70px -24px rgba(11, 43, 62, 0.28)',
        gold: '0 12px 32px -12px rgba(197, 163, 94, 0.45)',
      },
      keyframes: {
        'ken-burns': {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.09)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        'ken-burns': 'ken-burns 18s ease-out forwards',
        'float-slow': 'float-slow 3.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
