/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"] ,
  theme: {
    extend: {
      colors: {
        navy: "#0B0F19",
        navyDeep: "#0F1626",
        aiCyan: "#66E3FF",
        aiPurple: "#7C7CFF",
        bubbleUserFrom: "#2A2F45",
        bubbleUserTo: "#3A3F5C",
        bubbleAi: "#121826",
        mist: "#E6ECF5"
      },
      fontFamily: {
        display: ["\"Inter\"", "system-ui", "sans-serif"],
        mono: ["\"JetBrains Mono\"", "ui-monospace", "SFMono-Regular", "monospace"]
      },
      boxShadow: {
        glow: "0 0 20px rgba(102, 227, 255, 0.1)",
        glowStrong: "0 0 30px rgba(124, 124, 255, 0.25)",
        lift: "0 20px 60px rgba(0,0,0,0.35)"
      },
      borderColor: {
        glow: "rgba(102, 227, 255, 0.2)"
      }
    }
  },
  plugins: []
};
