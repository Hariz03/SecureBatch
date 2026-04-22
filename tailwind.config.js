/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0f172a',
        mist: '#f8fafc',
        aqua: '#0f766e',
        coral: '#f97316',
        pine: '#14532d',
        night: '#020617',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Manrope', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 20px 60px -22px rgba(15, 23, 42, 0.35)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.85', boxShadow: '0 0 0 rgba(16, 185, 129, 0)' },
          '50%': { opacity: '1', boxShadow: '0 0 28px rgba(16, 185, 129, 0.35)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        scan: {
          '0%': { transform: 'translateY(-130%)' },
          '100%': { transform: 'translateY(320%)' },
        },
      },
      animation: {
        float: 'float 8s ease-in-out infinite',
        glow: 'pulseGlow 3.2s ease-in-out infinite',
        shimmer: 'shimmer 2.2s linear infinite',
        scan: 'scan 6s linear infinite',
      },
    },
  },
  plugins: [],
};
