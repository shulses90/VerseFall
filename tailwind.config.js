/** Charte commune avec Only Men : obsidienne fumée, laiton vieilli, ivoire parchemin. */
export default {
  content: ['./index.html', './*.{ts,tsx}', './components/**/*.tsx', './hooks/**/*.ts', './lib/**/*.ts'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"OM Cinzel"', 'Georgia', 'serif'],
        sans: ['"OM Barlow"', '"Barlow Condensed"', '"Arial Narrow"', 'system-ui', 'sans-serif'],
        mono: ['"OM Barlow"', '"Barlow Condensed"', '"Arial Narrow"', 'system-ui', 'sans-serif'],
        prose: ['Georgia', '"Palatino Linotype"', '"Book Antiqua"', 'serif'],
      },
      colors: {
        obsidian: { 950: '#0a0c14', 900: '#141826', 850: '#1b2032', 800: '#262c42' },
        brass: { 200: '#f7e6b4', 300: '#f4d98c', 400: '#d8a846', 500: '#c99c44', 600: '#6b4c18' },
        slate: { 100: '#f4ead4', 200: '#ece1cb', 300: '#d8cdb8', 400: '#bfb39c', 500: '#a2967f', 600: '#847c6e', 700: '#4a453b', 800: '#332f2c' },
      },
      // Barlow Condensed est étroite : un cran de plus que l'échelle d'origine, pour rester lisible au téléphone.
      fontSize: {
        xs: ['0.9rem', { lineHeight: '1.25rem' }],
        sm: ['1.03rem', { lineHeight: '1.45rem' }],
      },
    },
  },
  plugins: [],
};
