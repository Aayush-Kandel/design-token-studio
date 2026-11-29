# Design Token Studio

Zero-dependency, browser-based CSS design token and theme generator. Tweak colors, spacing, typography, shadows, and borders with a live component preview, check text contrast, and copy ready-to-use CSS, JSON, or Tailwind `@theme` tokens.

**Live Demo:** https://aayush-kandel.github.io/design-token-studio/

## Features
- **Palette & Contrast:** Color pickers for primary, background, surface, and text with auto-contrasting button text, a live contrast ratio badge, and a 5-shade primary strip (click any swatch to copy).
- **Layout, Type & Shadows:** Live sliders for border radius, gap, card padding, font size, heading scale, line height, font family (`sans`, `serif`, `mono`), box-shadow, and border thickness.
- **Presets & Saves:** 4 built-in themes (Midnight, Paper Light, Forest, Sunset), a Randomize button, Reset, and `localStorage` custom theme saving/loading/deleting.
- **Multi-Format Export:** Switch between CSS `:root` variables, JSON tokens, and Tailwind v4 `@theme` config with one-click copy.

## Constraints
- **Zero Dependencies:** Pure HTML, CSS, and vanilla JavaScript.
- **Zero Static Markup:** `index.html` keeps an empty `<body>`; everything mounts from `app.js`.
- **Native Web Component:** Encapsulated inside `<token-studio>` using `customElements.define()` and Shadow DOM.
- **100% Branchless JS:** Zero `if`, `switch`, or ternary (`? :`) operators anywhere in `app.js`.

## Run Locally
Open `index.html` in a browser or serve the folder with any static server (like VS Code Live Server).