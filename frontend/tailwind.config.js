/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        black: "#05070f", // deep space navy background
        surface: "#0d1117", // card / panel background
        "surface-2": "#161b22", // inputs, elevated surfaces
        white: "#f0f6fc", // primary text
        silver: "#22d3ee", // neon cyan accent
        "silver-dark": "#0e7490", // deeper cyan
        gold: "#f59e0b", // prize pool / trophy
        muted: "#8b949e", // secondary text
        primary: "#3b82f6", // CTA blue
        "primary-dark": "#1d4ed8",
        border: "#30363d", // subtle border
        neon: {
          pink: "#ff003c",
          cyan: "#22d3ee",
          blue: "#3b82f6",
          dark: "#05070f",
          surface: "#0d1117",
        },
      },
      fontFamily: {
        gaming: ["'Inter'", "'Segoe UI'", "system-ui", "sans-serif"],
      },
      animation: {
        glow: "glow 2s ease-in-out infinite alternate",
        pulse: "pulse 2s cubic-bezier(0.4,0,0.6,1) infinite",
      },
      keyframes: {
        glow: {
          "0%": {
            boxShadow:
              "0 0 5px rgba(34,211,238,0.3), 0 0 10px rgba(34,211,238,0.2)",
          },
          "100%": {
            boxShadow:
              "0 0 20px rgba(34,211,238,0.6), 0 0 40px rgba(34,211,238,0.3)",
          },
        },
      },
      boxShadow: {
        neon: "0 0 15px rgba(34,211,238,0.4), 0 0 30px rgba(34,211,238,0.2)",
        "neon-blue":
          "0 0 15px rgba(59,130,246,0.5), 0 0 30px rgba(59,130,246,0.2)",
        card: "0 4px 24px rgba(0,0,0,0.6)",
      },
    },
  },
  plugins: [],
};
