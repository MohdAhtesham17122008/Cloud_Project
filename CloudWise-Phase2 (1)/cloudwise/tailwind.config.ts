import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        navy: '#102A56',
        blue: { 50: '#EFF6FF', 100: '#DBEAFE', 500: '#3478F6', 600: '#2563EB', 700: '#1D4ED8' },
      },
      boxShadow: { soft: '0 12px 36px rgba(15, 39, 75, 0.08)' },
    },
  },
  plugins: [],
};

export default config;
