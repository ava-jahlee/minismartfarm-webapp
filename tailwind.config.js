/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Pretendard', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'Roboto', 'sans-serif'],
      },
      colors: {
        'farm-green': '#2d5a27',
        'farm-light': '#e8f5e9',
        'soil-brown': '#8d6e63',
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'drip': 'drip 1s ease-in-out infinite',
        'spin-slow': 'spin 2s linear infinite',
        'glow': 'glow 2s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-15px)' },
        },
        drip: {
          '0%': { opacity: '0', transform: 'translateY(-20px)' },
          '50%': { opacity: '1' },
          '100%': { opacity: '0', transform: 'translateY(20px)' },
        },
        glow: {
          '0%, 100%': { filter: 'drop-shadow(0 0 15px rgba(255, 215, 0, 0.8))' },
          '50%': { filter: 'drop-shadow(0 0 30px rgba(255, 215, 0, 1))' },
        },
      },
    },
  },
  plugins: [],
}
