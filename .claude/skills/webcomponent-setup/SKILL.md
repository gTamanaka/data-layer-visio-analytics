---
name: webcomponent-setup
description: "Invoke to audit, scaffold, or fix a React + TanStack project for Shadow DOM web component deployment. Use when the user wants to: ship a React app as a custom element, configure vite for library/WC build, fix CSS leaking out of or into shadow root, redirect Radix portals into shadow root, expose runtime config via element attributes, or fix document.documentElement theme mutations. Skip for: normal SPA development, adding features unrelated to WC packaging, or debugging non-WC runtime issues."
user-invokable: true
metadata:
  version: "1.0.0"
  category: setup
  tags: [webcomponent, react, shadow-dom, frontend]
---

# Web Component Setup

Audits a React 19 + TanStack Router + TanStack Query + Tailwind v4 + shadcn/ui project and configures it for deployment as a self-contained Shadow DOM custom element.

---

## 1. Pre-Audit Scan

Run these checks before touching any file. Record results — use the load table below to pull in only the fix files you need.

### 1.1 Detect project conventions

| Convention | How to detect | Fallback |
|---|---|---|
| Package manager | `pnpm-lock.yaml` / `yarn.lock` / `package-lock.json` | `pnpm` |
| Import alias | Check `tsconfig.json` paths and `package.json` `imports` for `#/` vs `@/` | `#/` |
| WC entry file | `src/main.tsx` — look for `customElements.define` | `src/main.tsx` |
| CSS entry for WC | Look for `styles-wc.css` or similar separate from dev styles | `src/styles-wc.css` |
| Element tag name | Search for `customElements.define(` | must ask user if absent |
| Observed attributes | `static get observedAttributes()` in the custom element class | none |

### 1.2 Checklist — flag each item PASS / FAIL / MISSING

**Build config**
- [ ] `vite.config.wc.ts` exists (separate from `vite.config.ts`)
- [ ] WC config uses `build.lib` with `formats: ["es"]`
- [ ] WC config sets `cssCodeSplit: false`
- [ ] WC config includes `tanstackRouter({ target: 'react', autoCodeSplitting: true })` plugin
- [ ] `define` block includes `"process.env": JSON.stringify({})` (or equivalent)
- [ ] `define` block bakes OIDC vars from CI env (`VITE_OIDC_AUTHORITY`, `VITE_OIDC_CLIENT_ID`, `VITE_OIDC_REDIRECT_URI`)
- [ ] `package.json` has `"build:wc"` script pointing to `vite.config.wc.ts`
- [ ] `@tailwindcss/vite` is used (NOT `vite-plugin-tailwind-shadowdom`)

**CSS isolation**
- [ ] WC CSS file imported with `?inline` in the custom element class
- [ ] `:root` replaced with `:host` via `.replaceAll(":root", ":host")` in `connectedCallback` (not via a Vite plugin)
- [ ] `@property` rules extracted from compiled CSS and injected into `document.head` via `injectPropertyRules()` (shadow DOM ignores `@property` — border utilities break without this)

**Custom element class**
- [ ] Shadow DOM attached once in `connectedCallback`; React tree mounted via `startApp()` / unmounted via `stopApp()` (these can be called multiple times)
- [ ] `disconnectedCallback` calls `stopApp()` which calls `root.unmount()` and tears down router subscriptions
- [ ] `QueryClientProvider` uses the app's singleton `queryClient` — NOT `new QueryClient()` per element
- [ ] Root route file (`__root.tsx`) does NOT have its own `QueryClientProvider` (would override the WC-level one)
- [ ] `static get observedAttributes()` returns `["theme", "basepath", "api-url", "auth-token"]` (or subset used)
- [ ] `attributeChangedCallback` handles `theme` by toggling `dark` class on mount point (not `document.documentElement`)
- [ ] `attributeChangedCallback` handles `basepath` and `api-url` via `stopApp()` + `startApp()` (not `connectedCallback` re-call)
- [ ] `auth-token` handled via live `this.getAttribute("auth-token")` closure — no remount needed on token change
- [ ] Router uses `getRouter(basepath)` factory that creates memory history (not browser history)
- [ ] `syncRouterWithBrowser()` bridges memory router navigation to the browser URL bar

**API client**
- [ ] `setBaseUrl(apiUrl)` called synchronously in `InnerApp` before `RouterProvider` renders
- [ ] `setTokenGetter(getToken)` called synchronously in `InnerApp` before `RouterProvider` renders
- [ ] `getBaseUrl()` reads `_baseUrl` first; falls back to `import.meta.env.DEV ? "/dev-api" : VITE_API_URL`
- [ ] `ApiUrlContext` also provided in the tree for components using `useApiUrl()`

**Portal redirection**
- [ ] `src/shared/ui/portal-container-context.ts` exists
- [ ] `PortalContainerContext.Provider` wraps the React tree in `InnerApp` with `value={mountPoint}`
- [ ] Every Radix primitive that renders a Portal (`DropdownMenu`, `Dialog`, `Sheet`, `Select`, `AlertDialog`, `Popover`, `Tooltip`) has a patched wrapper reading `usePortalContainer()`

**Theme**
- [ ] No `document.documentElement.classList` mutations inside components (only allowed in `attributeChangedCallback`)
- [ ] `ThemeMountContext` exists at `src/shared/ui/theme-mount-context.ts`
- [ ] `ThemeMountContext.Provider` wraps the tree in `InnerApp` with `value={mountPoint}`
- [ ] Theme toggle components read `useThemeMount()` and target the mount point, not `document.documentElement`
- [ ] `next-themes` is absent (theme managed by `dark` class on mount point) or correctly configured to not target `document.documentElement`

**Runtime config**
- [ ] API base URL comes from `api-url` attribute → `setBaseUrl()` (runtime, per-mount)
- [ ] OIDC vars baked at build time via `define` in `vite.config.wc.ts` (deployment-time, same for all mounts)
- [ ] Auth token comes from `auth-token` attribute via live closure → `setTokenGetter()`

---

## 2. Load Table

After running the audit, read only the files whose checklist area has a FAIL or MISSING item.

| Checklist area has FAIL/MISSING | Load this file |
|---|---|
| Build config | `./02-build-config.md` |
| Custom element class / routing / API client | `./03-custom-element.md` |
| Portal redirection | `./04-portals.md` |
| Runtime config / `import.meta.env` / API URL / auth token | `./05-api-url.md` |
| CSS isolation | `./06-css.md` |
| Theme / `document.documentElement` | `./07-theme.md` |
| All fixes applied, need to verify | `./08-verification.md` |

Load `./08-verification.md` after all fixes are applied regardless of which areas were patched.
