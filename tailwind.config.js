/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Manrope', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        forest: {
          DEFAULT: 'var(--brand-primary, #214E42)',
          dark: '#183A31',
          tint: '#E8F0ED',
        },
        coral: {
          DEFAULT: 'var(--brand-secondary, #F0785A)',
          hover: '#DF6446',
          tint: '#FDECE7',
        },
        sun: {
          DEFAULT: '#F2C66D',
          tint: '#FDF6E4',
        },
        sky: {
          DEFAULT: '#8BBED0',
          tint: '#EAF4F8',
        },
        cream: '#FAF8F3',
        ink: {
          DEFAULT: '#252720',
          muted: '#5E6258',
        },
        line: '#E4E0D5',
      },
      borderRadius: {
        DEFAULT: '6px',
        sm: '4px',
        md: '6px',
        lg: '8px',
        xl: '10px',
        full: '9999px',
      },
    },
  },
  plugins: [],
};
