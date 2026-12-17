/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cosmic: {
          bg: '#080B18',
          surface: '#0E1328',
          card: '#131936',
          gold: '#D8B46A',
          goldLight: '#EAD19A',
          violet: '#8B5CF6',
          indigo: '#6366F1',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        cosmic: '0 20px 50px -15px rgba(8, 11, 24, 0.75), 0 0 32px -12px rgba(139, 92, 246, 0.25)',
        goldGlow: '0 0 28px -8px rgba(216, 180, 106, 0.35)',
      },
    },
  },
  plugins: [],
};
