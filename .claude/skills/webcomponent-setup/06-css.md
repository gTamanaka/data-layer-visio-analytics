# Fix: CSS — `styles-wc.css`

The WC CSS file must be a self-contained entry that imports only what the component needs — no dev-only imports.

```css
/* src/styles-wc.css */
@import "tailwindcss";
@import "./styles/globals.css";

/* Include typography plugin if used anywhere in the app */
@plugin "@tailwindcss/typography";

@theme {
  --font-sans: "YourFont", ui-sans-serif, system-ui, sans-serif;
}
```

Rules:
- `@import "tailwindcss"` must be present — Tailwind v4 generates `@property` rules here; browsers ignore `@property` inside shadow DOM, so they must be hoisted to `document.head` via `injectPropertyRules()` in the custom element class (see `03-custom-element.md`). Without this, `--tw-border-style` is unresolved and all `border-*` utilities render with `border-style: none`.
- Include `@plugin "@tailwindcss/typography"` if `prose` classes are used anywhere in the app. Omitting it from the WC CSS entry causes prose styles to disappear in the built component.
- No `@import` of dev-only files (devtools, debug overlays)
- Do NOT add `@custom-variant dark (&:is(.dark *))` — the dark variant is handled by `tailwindcss` itself when the mount point `div` carries the `dark` class. Adding this variant breaks dark mode inside the shadow root.
- The `?inline` import in the custom element class captures the entire compiled CSS as a string

Import in `main.tsx`:

```ts
import styles from "./styles-wc.css?inline";
```
