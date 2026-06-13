/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['IRANSans', 'sans-serif'],
        iransans: ['IRANSans'],
      },
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        synthwave: {
          ...require("daisyui/src/theming/themes")["aqua"],
          "fontFamily": "IRANSans, sans-serif",
        },
      },
    ],
  },
}