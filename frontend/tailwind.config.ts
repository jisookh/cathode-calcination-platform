import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17211b",
        steel: "#4b5b66",
        mist: "#eef2f0",
        field: "#f8faf8",
        oxide: "#9b4d32",
        nickel: "#25736a",
        cobalt: "#335f91",
      },
    },
  },
  plugins: [],
};

export default config;

