/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "selector",
  important: ".r5-widget",
  corePlugins: {
    container: false,
    preflight: false,
  },
  content: {
    relative: true,
    files: ["./src/**/*.{js,ts,jsx,tsx}"],
  },
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent) / .5)",
          foreground: "hsl(var(--accent-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        // Component tokens (`--r5-*`) — each one must also be declared in `cn()` (src/lib/utils.ts).
        "button-bg": "var(--r5-button-bg)",
        "button-hover-bg": "var(--r5-button-hover-bg)",
        "button-subtle-bg": "var(--r5-button-subtle-bg)",
        "button-text": "var(--r5-button-text)",
        "button-hover-text": "var(--r5-button-hover-text)",
        "button-border-color": "var(--r5-button-border-color)",
        "button-hover-border-color": "var(--r5-button-hover-border-color)",
        "input-bg": "var(--r5-input-bg)",
        "input-disabled-bg": "var(--r5-input-disabled-bg)",
        "input-text": "var(--r5-input-text)",
        "input-placeholder-text": "var(--r5-input-placeholder-text)",
        "input-border-color": "var(--r5-input-border-color)",
        "link-text": "var(--r5-link-text)",
        "link-hover-text": "var(--r5-link-hover-text)",
        "heading-text": "var(--r5-heading-text)",
      },
      spacing: {
        DEFAULT: "var(--spacing)",
      },
      borderRadius: {
        DEFAULT: "var(--radius)",
        button: "var(--r5-button-radius)",
        input: "var(--r5-input-radius)",
      },
      fontSize: {
        DEFAULT: "var(--font-size)",
        "button-text-size": "var(--r5-button-text-size)",
        "input-text-size": "var(--r5-input-text-size)",
        "heading-text-size": "var(--r5-heading-text-size)",
      },
      fontWeight: {
        "button-font-weight": "var(--r5-button-font-weight)",
        "heading-font-weight": "var(--r5-heading-font-weight)",
      },
      lineHeight: {
        DEFAULT: "var(--leading)",
        button: "var(--r5-button-leading)",
        input: "var(--r5-input-leading)",
      },
      width: {
        icon: "var(--leading)",
      },
      height: {
        icon: "var(--leading)",
        "button-height": "var(--r5-button-height)",
        "input-height": "var(--r5-input-height)",
      },
      size: {
        "button-height": "var(--r5-button-height)",
      },
      maxWidth: {
        "widget-max-width": "var(--r5-widget-max-width)",
      },
      padding: {
        DEFAULT: "var(--padding-y) var(--padding-x)",
        "button-padding-x": "var(--r5-button-padding-x)",
        "button-padding-y": "var(--r5-button-padding-y)",
        "input-padding-x": "var(--r5-input-padding-x)",
        "input-padding-y": "var(--r5-input-padding-y)",
      },
      borderWidth: {
        DEFAULT: "var(--border-width)",
        "button-border-width": "var(--r5-button-border-width)",
        "input-border-width": "var(--r5-input-border-width)",
      },
      boxShadow: {
        "button-shadow": "var(--r5-button-shadow)",
        "input-shadow": "var(--r5-input-shadow)",
      },
      keyframes: {
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
        "view-forward": {
          from: { opacity: "0", transform: "translateX(0.75rem)" },
        },
        "view-back": {
          from: { opacity: "0", transform: "translateX(-0.75rem)" },
        },
      },
      animation: {
        "caret-blink": "caret-blink 1.25s ease-out infinite",
        "view-forward": "view-forward 200ms ease-out",
        "view-back": "view-back 200ms ease-out",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    require("@tailwindcss/container-queries"),
    ({ addUtilities }) => {
      addUtilities({
        ".link-decoration": { textDecoration: "var(--r5-link-decoration)" },
        ".link-decoration:hover": { textDecoration: "var(--r5-link-hover-decoration)" },
      });
    },
    ({ addBase }) => {
      addBase({
        ".r5-widget *, .r5-widget ::before, .r5-widget ::after": {
          boxSizing: "border-box",
          borderStyle: "solid",
          borderWidth: 0,
          borderColor: "hsl(var(--border))",
        },
        ".r5-widget button, .r5-widget input, .r5-widget optgroup, .r5-widget select, .r5-widget textarea":
          {
            fontFamily: "inherit",
            fontFeatureSettings: "inherit",
            fontVariationSettings: "inherit",
            letterSpacing: "inherit",
          },
        ".r5-widget hr": {
          height: 0,
          color: "inherit",
          borderTopWidth: "1px",
        },
        ".r5-widget a": {
          color: "inherit",
          "-webkit-text-decoration": "inherit",
          textDecoration: "inherit",
        },
        ".r5-widget b, .r5-widget strong": {
          fontWeight: "bolder",
        },
        ".r5-widget small": {
          fontSize: "80%",
        },
        ".r5-widget sub, .r5-widget sup": {
          verticalAlign: "baseline",
          fontSize: "75%",
          lineHeight: 0,
          position: "relative",
        },
        ".r5-widget sub": {
          bottom: "-.25em",
        },
        ".r5-widget sup": {
          top: "-.5em",
        },
      });
    },
  ],
};
