/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory:   '#F7F5F0',
        card:    '#FAF8F5',
        border:  '#E5DFD5',
        amber:   {
          DEFAULT: '#C64D12',
          hover:   '#A83E0B',
        },
        apricot: {
          DEFAULT: '#F39F58',
          soft:    '#FDF1E6',
        },
        sage: {
          DEFAULT: '#2E6F40',
          soft:    '#ECF4EE',
          border:  '#BBD6C2',
        },
        ink:     {
          DEFAULT: '#242220',
          muted:   '#6E6963',
        },
      },
      borderRadius: {
        card: '16px',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
}
