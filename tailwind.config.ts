import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
        cream: {
          50: '#fffdf5',
          100: '#fef9e7',
          200: '#fdf2c4',
          300: '#fce796',
          400: '#fad764',
          500: '#f5be37',
        },
        portal: {
          blue: '#1e40af',
          yellow: '#fde047',
          cream: '#fffbeb',
          dark: '#0f172a',
        },
        status: {
          approved: '#10b981',
          rejected: '#ef4444',
          review: '#f59e0b',
          pickup: '#3b82f6',
          refunded: '#8b5cf6',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
