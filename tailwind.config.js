/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        raket: {
          bg: '#FFFFFF',
          surface: '#F3F4F6',
          border: '#E5E7EB',
          text: '#111827',
          primary: '#0ca682',
          'primary-dark': '#0a8a6d',
          'primary-light': '#e6f7f3',
          secondary: '#3B82F6',
          muted: '#6B7280',
          success: '#10B981',
          warning: '#F59E0B',
          error: '#EF4444',
        },
      },
      fontFamily: {
        sans: ['System'],
      },
    },
  },
  plugins: [],
};
