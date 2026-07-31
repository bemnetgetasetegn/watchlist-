import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#FF4D8D',
        'primary-light': '#FF8FAB',
        secondary: '#A855F7',
        'secondary-light': '#C084FC',
        accent: '#FFB703',
        dark: '#0F172A',
        'dark-card': '#1E293B',
        'dark-border': '#334155',
        'text-primary': '#F8FAFC',
        'text-secondary': '#94A3B8',
        'text-muted': '#64748B',
        pink: {
          '50': '#fdf2f8',
          '100': '#fce7f3',
          '200': '#fbcfe8',
          '300': '#f9a8d4',
          '400': '#f472b6',
          '500': '#ec4899',
          '600': '#FF4D8D',
          '700': '#be185d',
          '800': '#9d174d',
          '900': '#831843',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        'glow-pink': '0 0 30px rgba(255, 77, 141, 0.3)',
        'glow-purple': '0 0 30px rgba(168, 85, 247, 0.3)',
        'card': '0 20px 60px -15px rgba(0, 0, 0, 0.5)',
        'card-hover': '0 30px 80px -15px rgba(255, 77, 141, 0.3)',
      },
      backgroundImage: {
        'gradient-romantic': 'linear-gradient(135deg, #FF4D8D 0%, #A855F7 50%, #FFB703 100%)',
        'gradient-dark': 'linear-gradient(135deg, #0F172A 0%, #1a0a1a 50%, #0F172A 100%)',
        'gradient-card': 'linear-gradient(135deg, rgba(255, 77, 141, 0.05), rgba(168, 85, 247, 0.05))',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'float-delayed': 'float 6s ease-in-out 3s infinite',
        'heartbeat': 'heartbeat 1.5s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 20s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        heartbeat: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.15)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/aspect-ratio')],
};

export default config;
