import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        // Valkyrion military-grade palette
        "valk-bg": "#020617",
        "valk-bg-alt": "#020014",
        "valk-panel": "rgba(15,23,42,0.9)",
        "valk-cyan": "#22d3ee",
        "valk-cyan-soft": "#38bdf8",
        "valk-purple": "#a78bfa",
        "valk-border": "rgba(148,163,184,0.35)",
        // Status colors
        "status-active": "#10b981",
        "status-warning": "#f59e0b",
        "status-critical": "#ef4444",
        // Legacy compatibility
        border: "rgba(148,163,184,0.35)",
        input: "hsl(215 25% 20%)",
        ring: "#22d3ee",
        background: "#020617",
        foreground: "hsl(210 20% 95%)",
        primary: {
          DEFAULT: "#22d3ee",
          foreground: "#020617",
        },
        secondary: {
          DEFAULT: "rgba(15,23,42,0.9)",
          foreground: "hsl(210 20% 95%)",
        },
        destructive: {
          DEFAULT: "#ef4444",
          foreground: "hsl(210 20% 95%)",
        },
        muted: {
          DEFAULT: "rgba(15,23,42,0.9)",
          foreground: "hsl(215 15% 60%)",
        },
        accent: {
          DEFAULT: "#22d3ee",
          secondary: "#a78bfa",
          foreground: "#020617",
        },
        popover: {
          DEFAULT: "rgba(15,23,42,0.95)",
          foreground: "hsl(210 20% 95%)",
        },
        card: {
          DEFAULT: "rgba(15,23,42,0.9)",
          foreground: "hsl(210 20% 95%)",
        },
        classification: {
          unclassified: "hsl(120 50% 50%)",
          confidential: "hsl(45 90% 55%)",
          secret: "hsl(15 90% 55%)",
          topsecret: "hsl(0 80% 55%)",
        },
        status: {
          active: "#10b981",
          inactive: "hsl(215 15% 50%)",
          alert: "#f59e0b",
          critical: "#ef4444",
        },
        entity: {
          person: "hsl(200 90% 60%)",
          organization: "hsl(280 70% 60%)",
          location: "hsl(120 60% 50%)",
          event: "hsl(45 90% 60%)",
          asset: "hsl(15 80% 60%)",
        },
      },
      boxShadow: {
        "valk-soft": "0 0 0 1px rgba(148,163,184,0.14), 0 18px 40px rgba(0,0,0,0.85)",
        "valk-hover": "0 0 0 1px rgba(56,189,248,0.4), 0 18px 40px rgba(15,23,42,0.95)",
      },
      borderRadius: {
        "valk-lg": "0.9rem",
        "valk-xl": "1.2rem",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "Inter", "system-ui", "sans-serif"],
        ui: ["var(--font-geist-sans)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "JetBrains Mono", "SF Mono", "ui-monospace", "monospace"],
      },
      fontSize: {
        "2xs": "0.625rem",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-1000px 0" },
          "100%": { backgroundPosition: "1000px 0" },
        },
        load: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(300%)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        shimmer: "shimmer 2s linear infinite",
        load: "load 1.4s infinite",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "grid-pattern":
          "linear-gradient(to right, hsl(215 25% 20% / 0.1) 1px, transparent 1px), linear-gradient(to bottom, hsl(215 25% 20% / 0.1) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "24px 24px",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;