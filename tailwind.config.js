/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./src/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#0b1120",
        secondary: "#94a3b8",
        tertiary: "#172033",
      },
      screens: {
        xs: "450px",
      },
    },
  },
  plugins: [],
}

export default config
