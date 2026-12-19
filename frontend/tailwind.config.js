/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#090D0B',
        'obsidian-elevated': '#0E1511',
        'obsidian-secondary': '#101813',
        card: '#142019',
        emerald: {
          DEFAULT: '#00C897',
          brand: '#00C897',
          deep: '#123B2C',
          mint: '#A5F3D0',
        },
        gold: {
          DEFAULT: '#D6B779',
          champagne: '#D6B779',
          dim: '#A88A4F',
        },
        ink: {
          DEFAULT: '#F2F5F1',
          muted: '#89958F',
          subtle: '#5E6B64',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['Manrope', '"Plus Jakarta Sans"', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderColor: {
        glass: 'rgba(0, 200, 151, 0.16)',
        hairline: 'rgba(242, 245, 241, 0.08)',
        gold: 'rgba(214, 183, 121, 0.28)',
      },
      boxShadow: {
        emerald: '0 0 28px rgba(0, 200, 151, 0.14)',
        'emerald-sm': '0 0 14px rgba(0, 200, 151, 0.1)',
        gold: '0 0 24px rgba(214, 183, 121, 0.12)',
        card: '0 16px 40px -24px rgba(0, 0, 0, 0.85)',
      },
      backgroundImage: {
        'gold-gradient':
          'linear-gradient(135deg, #D6B779 0%, #EFE0B8 50%, #B89452 100%)',
        'emerald-gradient':
          'linear-gradient(135deg, #00C897 0%, #0A9B77 100%)',
      },
      animation: {
        'float-slow': 'floatSlow 7s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3.6s ease-in-out infinite',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.45' },
          '50%': { opacity: '0.8' },
        },
      },
    },
  },
  plugins: [],
};
