/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ledger: {
          obsidian: '#090B10',
          surface: '#11151F',
          elevated: '#171C28',
          emerald: '#10B981',
          mint: '#34D399',
          gold: '#F59E0B',
        },
      },
      boxShadow: {
        neon: '0 10px 28px -6px rgba(16, 185, 129, 0.42)',
        'neon-lg': '0 14px 36px -6px rgba(16, 185, 129, 0.55)',
        blueGlow: '0 8px 24px -6px rgba(16, 185, 129, 0.35)',
        panel: '0 16px 42px -14px rgba(2, 6, 23, 0.65)',
        'panel-light': '0 10px 30px -10px rgba(15, 23, 42, 0.08)',
      },
      animation: {
        floatSlow: 'floatSlow 7s ease-in-out infinite',
        fadeInUp: 'fadeInUp 0.32s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        pulseSoft: 'pulseSoft 2.8s ease-in-out infinite',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.75' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
