/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Paleta del diseño del CMS
        accent:    '#2563EB',  // azul rey
        'accent-hover': '#1D4ED8',
        surface:   '#FFFFFF',
        secondary: '#F8FAFC',
        border:    '#E2E8F0',
        muted:     '#64748B',
        foreground:'#1E293B',
      },
      borderRadius: {
        'xl2': '14px',
        '2xl': '16px',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
}
