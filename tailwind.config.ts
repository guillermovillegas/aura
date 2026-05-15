import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: { 0: '#0a0a0d', 1: '#0d0d11', 2: '#14141a', 3: '#1a1a20' },
        line: { DEFAULT: '#1c1c22', strong: '#25252b' },
        text: {
          0: '#e8e8ec',
          1: '#d4d4d8',
          2: '#b4b4ba',
          3: '#8b8b93',
          4: '#6b6b73',
          5: '#50505a',
        },
        accent: {
          DEFAULT: '#ffae00',
          warm: '#ff5e7a',
          cool: '#8cd',
          good: '#3ddc97',
          bad: '#ff5070',
        },
        tk: {
          drums: '#ff5e7a',
          bass: '#4a6bff',
          keys: '#9b5fff',
          synth: '#ffa84a',
          vox: '#3ddc97',
        },
      },
      fontFamily: { sans: ['ui-sans-serif', '-apple-system', 'SF Pro Text', 'system-ui'] },
      fontSize: { '2xs': '10px' },
    },
  },
  plugins: [],
};
export default config;
