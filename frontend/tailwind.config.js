/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./pages/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Bravo brand palette — dark green / bright green / white
        bravo: {
          DEFAULT: "#0F5132", // deep green (logo bg)
          dark: "#0A3D24",
          mid: "#1B7A4B",
          light: "#7ED957", // bright lime accent
          lighter: "#C7F0A8",
          bg: "#F4FBF1",
          ink: "#0B2A1A",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        soft: "0 6px 24px -8px rgba(15, 81, 50, 0.18)",
        "glow-amber": "0 0 0 1px rgba(251,191,36,0.4), 0 8px 28px -6px rgba(251,191,36,0.55)",
        "glow-red": "0 0 0 1px rgba(239,68,68,0.35), 0 10px 32px -8px rgba(239,68,68,0.5)",
        "glow-green": "0 0 0 1px rgba(126,217,87,0.35), 0 10px 32px -8px rgba(126,217,87,0.45)",
      },
    },
  },
  plugins: [],
};
