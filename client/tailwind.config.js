/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        emerald: {
          brand: '#087A50',
          forest: '#064B36',
          tint: '#E8F3EE',
        },
        ivory: {
          DEFAULT: '#FAF9F5',
          soft: '#F2F3F0',
        },
        gold: {
          champagne: '#C6A66B',
          soft: '#F6F0E3',
        },
        ink: {
          DEFAULT: '#111815',
          muted: '#52605A',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        urdu: ['"Noto Nastaliq Urdu"', 'serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(6, 75, 54, 0.04), 0 8px 24px -8px rgba(6, 75, 54, 0.08)',
        elevated: '0 4px 12px rgba(6, 75, 54, 0.06), 0 20px 44px -16px rgba(6, 75, 54, 0.14)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.375rem',
      },
    },
  },
  plugins: [],
};
