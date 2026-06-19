# Post-Fix Verification

## Build check

```bash
pnpm build:wc
```

Verify:
- Build completes without errors
- `dist/wc/` contains a single `.js` file (and optionally `.css` if not inlined)

## Audit checklist re-run

Re-run the Section 1.2 checklist from `SKILL.md`. All items must be PASS before marking the task complete.

## Smoke-test HTML

Create `demo/index.html` (or update if it exists):

```html
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>WC Demo</title></head>
<body>
  <your-element-wc
    theme="light"
    basepath="/"
    api-url="https://your-api.example.com"
  ></your-element-wc>
  <script type="module" src="../dist/wc/your-element-wc.js"></script>
</body>
</html>
```

Preview:
```bash
pnpm preview:wc
```

**`localStorage` origin warning:** `localStorage` is scoped per origin (`protocol + host + port`). If the app stores auth tokens (or any state) in `localStorage`, the demo server must run on the **same port** where those tokens were written. A token set at `localhost:3000` is invisible at `localhost:4000`. Kill the dev server before running the WC demo, or use the same port.

## Lint

```bash
pnpm check   # Biome
npx tsc --noEmit
```

---

## Common Failure Modes

| Symptom | Root cause | Fix file |
|---|---|---|
| API calls fail silently in WC build | `import.meta.env.VITE_API_URL` resolved to `undefined`; `setBaseUrl` not called | `05-api-url.md` |
| OIDC auth broken in WC build | `VITE_OIDC_*` not baked via `define` in `vite.config.wc.ts` | `02-build-config.md` |
| Dropdowns/modals render behind shadow root or at wrong position | Radix portals targeting `document.body` | `04-portals.md` |
| Dark mode not working inside WC | `document.documentElement` mutated instead of mount point | `07-theme.md` |
| Tailwind CSS vars (`--background`, etc.) not applied | `:root` not replaced with `:host` | `03-custom-element.md` |
| `@property` CSS registration warnings / border utilities broken | `@property` rules inside shadow root; need `injectPropertyRules()` | `03-custom-element.md` |
| `useTheme()` returns `"system"` fallback always | `ThemeProvider` missing from React tree | `07-theme.md` |
| WC navigation doesn't update browser URL | `syncRouterWithBrowser()` missing or not called | `03-custom-element.md` |
| Browser back/forward breaks WC navigation | `syncRouterWithBrowser()` popstate handler not set up | `03-custom-element.md` |
| Second WC instance ignores its `basepath` | Singleton router shared between instances; must use `getRouter(basepath)` factory | `03-custom-element.md` |
| CSS leaks from host page into shadow root | No `attachShadow({ mode: "open" })` | `03-custom-element.md` |
| Memory leak on element removal | `stopApp()` not called in `disconnectedCallback` | `03-custom-element.md` |
| Auth token not sent after rotation | Token baked into closure at mount time; use live `this.getAttribute("auth-token")` closure | `05-api-url.md` |
| Loaders see wrong API URL | `setBaseUrl` called after `RouterProvider` renders; must be synchronous in `InnerApp` | `05-api-url.md` |
| prose/typography styles missing in WC | `@plugin "@tailwindcss/typography"` absent from `styles-wc.css` | `06-css.md` |
