export default {
  content: ['./index.html', './src/**/*.js'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', 'Inter Variable', 'system-ui', 'sans-serif'],
        body: ['Inter Variable', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          300: '#A5B4FC',
          400: '#818CF8',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
          800: '#3730A3',
          900: '#312E81',
        },
        accent: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        }
      },
      backdropBlur: { xs: '2px' },
      ringWidth: { 3: '3px' },
      boxShadow: {
        xs: '0 1px 2px 0 rgb(15 23 42 / 0.05)',
        'shell': '0 24px 64px -16px rgba(30, 41, 59, 0.14), 0 4px 16px -4px rgba(79, 70, 229, 0.06)',
        'nav-pill': '0 8px 20px -6px rgba(79, 70, 229, 0.16), 0 2px 6px -1px rgba(15, 23, 42, 0.04)',
        'mark-glow': '0 14px 28px -6px rgba(79, 70, 229, 0.45)',
        'card-soft': '0 4px 16px -4px rgba(15, 23, 42, 0.04)',
        'card-hover': '0 12px 24px -8px rgba(79, 70, 229, 0.14)',
      }
    }
  }
};
