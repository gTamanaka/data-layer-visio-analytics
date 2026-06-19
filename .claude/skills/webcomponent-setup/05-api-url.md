# Fix: API URL & Token

This project distinguishes two categories of runtime config:

| Config | Source | Why |
|---|---|---|
| API base URL | `api-url` element attribute → `setBaseUrl()` | Per-mount runtime — each host page may point to a different API |
| OIDC authority / client ID | Baked via `define` in `vite.config.wc.ts` | Deployment-time config — same for all mounts in a given build |
| Auth token | `auth-token` element attribute → `setTokenGetter()` | Rotates at runtime without remounting |

## API base URL

`import.meta.env.VITE_API_URL` resolves to `undefined` in the WC build. API base URLs must come from element attributes.

### Pattern: `client.ts`

```ts
// src/shared/api/client.ts
let _getToken: () => string | null | undefined = () => null;
let _baseUrl: string | null = null;

export function setTokenGetter(fn: () => string | null | undefined) {
  _getToken = fn;
}

export function setBaseUrl(url: string) {
  _baseUrl = url;
}

export function getBaseUrl(): string {
  if (_baseUrl !== null) return _baseUrl;
  // DEV fallback: Vite proxy routes /dev-api → https://api.visio.dev.br
  return import.meta.env.DEV ? "/dev-api" : (import.meta.env.VITE_API_URL as string);
}
```

### Where it's called

In `InnerApp` (the component rendered inside the element), before `RouterProvider`:

```tsx
function InnerApp({ router, apiUrl, mountPoint, getToken }: InnerAppProps) {
  // Synchronous — route loaders call getBaseUrl() before first render
  setTokenGetter(getToken);
  if (apiUrl !== null) setBaseUrl(apiUrl);
  // ...
}
```

`setBaseUrl` is called synchronously so that loaders running during the first render see the correct URL. The `ApiUrlContext` is also provided in the tree for components that read it via `useApiUrl()`.

### `ApiUrlContext` (for React consumers)

```ts
// src/shared/api/api-url-context.ts
import { createContext, useContext } from "react";

export const ApiUrlContext = createContext<string>("");

export function useApiUrl(): string {
  return useContext(ApiUrlContext);
}
```

If a component needs the URL only inside React, `useApiUrl()` is sufficient. If the URL is needed outside React (e.g., in plain fetch utility functions called by loaders), use `getBaseUrl()` which reads from the module-level `_baseUrl`.

## OIDC configuration (baked at build time)

OIDC vars are NOT element attributes — they are baked in via `define` in `vite.config.wc.ts`:

```ts
define: {
  "import.meta.env.VITE_OIDC_AUTHORITY": JSON.stringify(process.env.VITE_OIDC_AUTHORITY ?? ""),
  "import.meta.env.VITE_OIDC_CLIENT_ID": JSON.stringify(process.env.VITE_OIDC_CLIENT_ID ?? ""),
  "import.meta.env.VITE_OIDC_REDIRECT_URI": JSON.stringify(process.env.VITE_OIDC_REDIRECT_URI ?? ""),
},
```

`buildOidcConfig()` reads these as fallbacks but accepts overrides for testing:

```ts
export function buildOidcConfig(overrides: {
  authority?: string | null;
  clientId?: string | null;
  redirectUri?: string | null;
} = {}): AuthProviderProps {
  const authority =
    overrides.authority ?? import.meta.env.VITE_OIDC_AUTHORITY ?? PROD_AUTHORITY;
  // ...
}
```

## Auth token

The parent app passes a JWT via `auth-token` attribute. The `getToken` closure reads it live:

```ts
const getToken = () => this.getAttribute("auth-token");
```

This is set via `setTokenGetter(getToken)` in `InnerApp`. The closure reads the current attribute value on each `apiClient` call — no remount needed when the token rotates.

## Dev proxy

During SPA development, Vite proxies API and OAuth calls:

```ts
// vite.config.ts (dev config only)
proxy: {
  "/dev-api": {
    target: "https://api.visio.dev.br",
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/dev-api/, ""),
  },
  "/dev-oauth": {
    target: "https://oauth.visio.dev.br",
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/dev-oauth/, ""),
  },
},
```

`getBaseUrl()` returns `"/dev-api"` when `import.meta.env.DEV` is true. This is tree-shaken out of the WC build.

## Audit: find remaining `import.meta.env` references

```bash
grep -rn "import\.meta\.env" src/
```

Expected hits that are fine:
- `import.meta.env.DEV` in `client.ts` — tree-shaken out of WC build (Vite replaces with `false`)
- `import.meta.env.VITE_OIDC_*` in `oidc-config.ts` — baked in via `define`

Hits that need fixing:
- Any `import.meta.env.VITE_API_URL` used outside `client.ts` — replace with `getBaseUrl()`
- Any `import.meta.env.VITE_*` for config that should be a runtime attribute
