/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#dbe7ff',
          200: '#bcd2ff',
          300: '#8eb3ff',
          400: '#5b8bff',
          500: '#3565ff',
          600: '#1f47f0',
          700: '#1936cf',
          800: '#1a30a3',
          900: '#1c2e7f',
        },
        danger: {
          500: '#f43f5e',
          600: '#e11d48',
          700: '#be123c',
        },
        warning: {
          500: '#f59e0b',
          600: '#d97706',
        },
        success: {
          500: '#10b981',
          600: '#059669',
        },
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #3565ff 0%, #1f47f0 50%, #6d28d9 100%)',
        'gradient-dashboard':
          'radial-gradient(circle at 20% 0%, rgba(99,102,241,0.12), transparent 40%), radial-gradient(circle at 80% 100%, rgba(236,72,153,0.10), transparent 50%)',
        'gradient-landing':
          'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(120, 119, 198, 0.3), transparent), radial-gradient(ellipse 60% 40% at 100% 0%, rgba(249, 115, 22, 0.15), transparent), radial-gradient(ellipse 50% 30% at 0% 100%, rgba(59, 130, 246, 0.15), transparent)',
        'gradient-cta':
          'linear-gradient(135deg, rgba(249,115,22,0.2) 0%, rgba(139,92,246,0.25) 50%, rgba(59,130,246,0.2) 100%)',
      },
      boxShadow: {
        glow: '0 10px 40px -10px rgba(53, 101, 255, 0.5)',
        card: '0 4px 24px -6px rgba(15, 23, 42, 0.12)',
        cardDark: '0 8px 32px -8px rgba(0, 0, 0, 0.5)',
        'glow-orange': '0 0 60px -12px rgba(249, 115, 22, 0.5)',
        'glow-purple': '0 0 60px -12px rgba(139, 92, 246, 0.5)',
        'glow-blue': '0 0 60px -12px rgba(59, 130, 246, 0.5)',
        'glass': '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
      },
      keyframes: {
        pulseRing: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(244, 63, 94, 0.45)' },
          '50%': { boxShadow: '0 0 0 10px rgba(244, 63, 94, 0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
      },
      animation: {
        pulseRing: 'pulseRing 1.6s ease-out infinite',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 8s linear infinite',
      },
    },
  },
  plugins: [],
};
