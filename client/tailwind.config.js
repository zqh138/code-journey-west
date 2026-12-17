/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          500: "#6366F1"
        },
        bg: "#0F0F1A"
      },
      fontFamily: {
        sans: ["Sora", "ui-sans-serif", "system-ui"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular"]
      },
      boxShadow: {
        glass: "0 10px 30px rgba(0,0,0,0.35)"
      }
    }
  },
  plugins: []
};

