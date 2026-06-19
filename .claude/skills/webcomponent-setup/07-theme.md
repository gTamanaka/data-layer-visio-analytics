# Fix: Theme — `document.documentElement` Mutations & `next-themes`

## Locate all mutations

```bash
grep -rn "document\.documentElement" src/
```

## Classification

| Mutation | Action |
|---|---|
| `classList.add/remove/toggle` for theme classes | Replace with mutation on shadow root mount point via context |
| `setAttribute("data-theme", ...)` | Same — target mount point |
| `style.colorScheme = ...` | Move inside the shadow element's style injection |
| Reading computed styles for layout | Acceptable — reads are fine, writes are not |

## Fix pattern — theme toggle component

**Before (breaks WC — styles bleed out of shadow root):**
```ts
function applyThemeMode(mode: ThemeMode) {
  document.documentElement.classList.remove("light", "dark");
  document.documentElement.classList.add(resolved);
  document.documentElement.setAttribute("data-theme", mode);
  document.documentElement.style.colorScheme = resolved;
}
```

**Step 1 — create `ThemeMountContext`:**
```tsx
// src/shared/ui/theme-mount-context.ts
import { createContext, useContext } from "react";

export const ThemeMountContext = createContext<HTMLElement | null>(null);
export function useThemeMount() {
  return useContext(ThemeMountContext);
}
```

**Step 2 — provide it in `connectedCallback`:**
```tsx
<ThemeMountContext.Provider value={mountPoint}>
  ...
</ThemeMountContext.Provider>
```

**Step 3 — fix the theme toggle component:**
```tsx
import { useThemeMount } from "#/shared/ui/theme-mount-context";

function applyThemeMode(target: HTMLElement, mode: ThemeMode) {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved = mode === "auto" ? (prefersDark ? "dark" : "light") : mode;
  target.classList.remove("light", "dark");
  target.classList.add(resolved);
}

export default function ThemeToggle() {
  const mount = useThemeMount();
  function toggleMode() {
    // ...
    if (mount) applyThemeMode(mount, nextMode);
    else applyThemeMode(document.documentElement, nextMode); // dev SPA fallback
  }
}
```

The `else` fallback keeps the component working in the SPA dev server context.

---

## Fix: `next-themes` and `useTheme()`

`next-themes` `ThemeProvider` mutates `document.documentElement` internally — incompatible with Shadow DOM.

**Check:**
```bash
grep -rn "useTheme\|ThemeProvider" src/
```

**Option A — Remove `next-themes` (recommended for WC-first):**
- Remove `ThemeProvider` from the tree
- Replace `useTheme()` calls with `useThemeMount` context (see above)
- Update `sonner.tsx` to derive theme from mount point class:
  ```tsx
  const theme = mountPoint?.classList.contains("dark") ? "dark" : "light"
  ```

**Option B — Keep `next-themes`, prevent `document.documentElement` mutation:**
- Pass `attribute="class"` and `storageKey` to `ThemeProvider`
- Patch `document.documentElement` references — fragile, not recommended

Option A is cleaner for WC deployment. Option B is acceptable only if the app also runs as a standalone SPA and `localStorage` theme persistence is required.
