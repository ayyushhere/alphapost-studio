/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brutal: {
          bg: '#09090B',
          surface: '#121218',
          elevated: '#181822',
          input: '#0D0D12',
          border: '#2B2B36',
          borderStrong: '#FAFAFA',
          yellow: '#FFD21F',
          cyan: '#22D3EE',
          mint: '#4ADE80',
          coral: '#FF5E3A',
          violet: '#A78BFA',
        },
        ink: {
          primary: '#FAFAFA',
          secondary: '#D4D4D8',
          muted: '#A1A1AA',
          dim: '#71717A',
        }
      },
      fontFamily: {
        display: ['Space Grotesk', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'nb-sm': '3px 3px 0px #000000',
        'nb': '4px 4px 0px #000000',
        'nb-yellow': '4px 4px 0px #FFD21F',
        'nb-yellow-lg': '6px 6px 0px #FFD21F',
        'nb-white': '4px 4px 0px #FAFAFA',
        'nb-cyan': '4px 4px 0px #22D3EE',
        'nb-mint': '4px 4px 0px #4ADE80',
        'nb-coral': '4px 4px 0px #FF5E3A',
      }
    },
  },
  plugins: [],
};
