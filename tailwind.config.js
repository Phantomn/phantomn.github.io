/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './content/**/*.{md,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Semantic tokens backed by CSS variables (RGB-triplet channels so
        // Tailwind /opacity modifiers like `bg-bg/90` work). Values flip via
        // the `dark` class on <html>.
        bg: 'rgb(var(--bg) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        fg: 'rgb(var(--fg) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        faint: 'rgb(var(--faint) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        'line-strong': 'rgb(var(--line-strong) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['var(--font-noto)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'monospace'],
      },
      // The plugin draws literal backticks around inline code; app/globals.css
      // sets it apart with a background instead.
      typography: {
        DEFAULT: {
          css: { 'code::before': { content: 'none' }, 'code::after': { content: 'none' } },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}
