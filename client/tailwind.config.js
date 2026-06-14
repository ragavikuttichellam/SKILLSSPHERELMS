import typography from '@tailwindcss/typography';

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4ff',
          500: '#7c3aed',
          600: '#2563eb',
          900: '#111827'
        },
        ink: '#e5e7eb',
        night: '#050816',
        glass: 'rgba(255,255,255,0.08)'
      }
    }
  },
  plugins: [typography]
};