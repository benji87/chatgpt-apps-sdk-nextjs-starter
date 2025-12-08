/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],  
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Light Mode Colors
        light: {
          background: {
            primary: '#FFFFFF',
            secondary: '#E8E8E8',
            tertiary: '#F3F3F3',
          },
          border: {
            primary: 'red',
            secondary: 'green',
            tertiary: 'yellow',
          },
          text: {
            primary: '#0D0D0D',
            secondary: '#5D5D5D',
            tertiary: '#8F8F8F',
            inverted: '#8F8F8F', // on black background
          },
          icon: {
            primary: '#0D0D0D',
            secondary: '#5D5D5D',
            tertiary: '#8F8F8F',
            inverted: '#8F8F8F', // on black background
          },
        },
        // Dark Mode Colors
        dark: {
          background: {
            primary: '#212121',
            secondary: '#303030',
            tertiary: '#414141',
          },
          border: {
            primary: '#212121',
            secondary: '#303030',
            tertiary: '#414141',
          },
          text: {
            primary: '#FFFFFF',
            secondary: '#CDCDCD',
            tertiary: '#AFAFAF',
            inverted: '#AFAFAF', // on white background
          },
          icon: {
            primary: '#FFFFFF',
            secondary: '#CDCDCD',
            tertiary: '#AFAFAF',
            inverted: '#AFAFAF', // on white background
          },
        },
        // Accent Colors (work in both light and dark modes)
        accent: {
          blue: '#0285FF',
          red: {
            light: '#E02E2A', // for light mode
            dark: '#FF8583',  // for dark mode
          },
          orange: {
            light: '#E25507', // for light mode
            dark: '#FF9E6C',  // for dark mode
          },
          green: {
            light: '#008635', // for light mode
            dark: '#40C977',  // for dark mode
          },
        },
        // Semantic color mappings for easy use
        background: {
          primary: 'var(--color-background-primary)',
          secondary: 'var(--color-background-secondary)',
          tertiary: 'var(--color-background-tertiary)',
        },        
        text: {
          primary: 'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
          tertiary: 'var(--color-text-tertiary)',
          inverted: 'var(--color-text-inverted)',
        },
        icon: {
          primary: 'var(--color-icon-primary)',
          secondary: 'var(--color-icon-secondary)',
          tertiary: 'var(--color-icon-tertiary)',
          inverted: 'var(--color-icon-inverted)',
        },
        border: {
            primary: 'var(--color-border-primary)',
            secondary: 'var(--color-border-secondary)',
            tertiary: 'var(--color-border-tertiary)',
        }
      },
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          '"Noto Sans"',
          'sans-serif',
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          '"SF Mono"',
          'Consolas',
          '"Liberation Mono"',
          'Menlo',
          'monospace',
        ],
      },
    },
  },
  plugins: [],
}
