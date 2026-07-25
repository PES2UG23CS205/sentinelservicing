/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        amex: {
          blue: "#006FCF",
          dark: "#00175A",
          light: "#F4F6F9",
          green: "#00875A",
          orange: "#DE350B",
          card: "#FFFFFF",
          border: "#E1E6EB"
        }
      }
    },
  },
  plugins: [],
}
