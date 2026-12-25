/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        fg: 'var(--fg)',
        muted: 'var(--muted)',
        line: 'var(--line)',
        accent: 'var(--accent)',
        alert: 'var(--alert)',
      },
      fontFamily: {
        sans: ['"Mona Sans Variable"', 'system-ui', 'sans-serif'],
        mono: ['"Monaspace Neon"', 'ui-monospace', 'monospace'],
      },
      screens: {
        md: '820px',
      },
    },
  },
  plugins: [],
};
