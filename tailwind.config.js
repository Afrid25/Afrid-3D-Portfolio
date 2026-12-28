import plugin from "tailwindcss/plugin"

// Colours come from the CSS variables in src/app/globals.css (single source of truth).
const token = (name) => `rgb(var(--color-${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
const config = {
  content: ["./src/**/*.{js,jsx}", "./components/**/*.{js,jsx}", "./lib/**/*.{js,jsx}"],
  theme: {
    // Only three radii exist in this design: 8px, 16px and full.
    borderRadius: {
      none: "0",
      DEFAULT: "8px",
      lg: "8px",
      "2xl": "16px",
      full: "9999px",
    },
    extend: {
      colors: {
        bg: token("bg"),
        surface: token("surface"),
        band: token("band"),
        raised: token("raised"),
        border: token("border"),
        text: token("text"),
        muted: token("muted"),
        accent: token("accent"),
        "accent-hover": token("accent-hover"),
        "on-accent": token("on-accent"),
        video: token("video"),
      },
      fontFamily: {
        sans: ["var(--font-geist)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      screens: {
        xs: "450px",
      },
    },
  },
  plugins: [
    // Phones in landscape: `short:` styles save height in the chat.
    plugin(({ addVariant }) => addVariant("short", "@media (max-height: 480px)")),
  ],
}

export default config
