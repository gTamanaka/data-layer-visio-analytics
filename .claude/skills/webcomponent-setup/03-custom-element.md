# Fix: Custom Element Class

Generate `src/main.tsx` (or the file identified in the pre-audit) to match this scaffold. Adjust element tag name, CSS import path, and observed attributes to match the project.

```tsx
// src/main.tsx
import React, { useEffect } from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./shared/query"; // singleton — see note below
import { getRouter } from "./router";          // factory — see note below
import { setTokenGetter, setBaseUrl } from "./shared/api/client";
import { PortalContainerContext } from "./shared/ui/portal-container-context";
import { ApiUrlContext } from "./shared/api/api-url-context";
import { ThemeMountContext } from "./shared/ui/theme-mount-context";
import styles from "./styles-wc.css?inline";

const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=YourFont&display=swap";

// ---------------------------------------------------------------------------
// Error boundary
// ---------------------------------------------------------------------------

class ErrorBoundary extends React.Component<
  { children: React.ReactNode; mountPoint: HTMLElement },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[your-element-wc] React error:", error, info.componentStack);
  }
  render() {
    if (this.state.error) {
      this.props.mountPoint.style.cssText =
        "padding:1rem;font-family:monospace;color:red;white-space:pre-wrap";
      return (
        <div>
          <strong>your-element-wc error:</strong>
          <pre>{this.state.error.message}</pre>
          <pre>{this.state.error.stack}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

// ---------------------------------------------------------------------------
// Inner React app — extracted as component so context providers render
// after RouterProvider is constructed (avoids stale closure issues).
// ---------------------------------------------------------------------------

interface InnerAppProps {
  router: ReturnType<typeof getRouter>;
  apiUrl: string | null;
  mountPoint: HTMLElement;
  getToken: () => string | null;
}

function InnerApp({ router, apiUrl, mountPoint, getToken }: InnerAppProps) {
  // Synchronous — must run before RouterProvider so loaders get the correct values.
  setTokenGetter(getToken);
  if (apiUrl !== null) setBaseUrl(apiUrl);

  useEffect(() => {
    router.invalidate();
  }, [router]);

  return (
    <ApiUrlContext.Provider value={apiUrl ?? ""}>
      <ThemeMountContext.Provider value={mountPoint}>
        <PortalContainerContext.Provider value={mountPoint}>
          <RouterProvider router={router} context={{}} />
        </PortalContainerContext.Provider>
      </ThemeMountContext.Provider>
    </ApiUrlContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Browser URL sync
//
// The WC uses memory history so its internal navigation never touches the
// parent app's router. This bridge syncs in both directions:
//   • WC navigates → push to browser URL bar via History.prototype.pushState
//     (prototype-level call bypasses instance patches applied by parent routers)
//   • Browser back/forward → sync the memory router to the new URL
// ---------------------------------------------------------------------------

function syncRouterWithBrowser(
  router: ReturnType<typeof getRouter>,
  basepath: string,
): () => void {
  let lastBrowserPath = window.location.pathname + window.location.search;

  const unsubscribeRouter = router.subscribe("onResolved", () => {
    const { pathname, searchStr } = router.state.location;
    const fullPath = (basepath !== "/" ? basepath : "") + pathname + (searchStr ?? "");
    if (fullPath === lastBrowserPath) return;
    lastBrowserPath = fullPath;
    History.prototype.pushState.call(window.history, null, "", fullPath);
  });

  const onPopState = () => {
    const next = window.location.pathname + window.location.search;
    const relative =
      basepath !== "/" && next.startsWith(basepath)
        ? next.slice(basepath.length) || "/"
        : next;
    lastBrowserPath = next;
    router.navigate({ to: relative, replace: true });
  };
  window.addEventListener("popstate", onPopState);

  return () => {
    unsubscribeRouter();
    window.removeEventListener("popstate", onPopState);
  };
}

// ---------------------------------------------------------------------------
// Web component
// ---------------------------------------------------------------------------

class YourElementWC extends HTMLElement {
  private mountPoint: HTMLElement | null = null;
  private root: ReactDOM.Root | null = null;
  private teardownRouting: (() => void) | null = null;

  static get observedAttributes() {
    // auth-token: read via getToken closure — no remount needed on change
    return ["theme", "basepath", "api-url", "auth-token"];
  }

  // Shadow DOM is attached once here. startApp/stopApp handle the React tree
  // and routing lifecycle independently so they can be called multiple times
  // when observed attributes change.
  connectedCallback() {
    const shadow = this.attachShadow({ mode: "open" });

    // 1. Inject styles — :root → :host so CSS vars scope to shadow root
    const styleEl = document.createElement("style");
    styleEl.textContent =
      styles.replaceAll(":root", ":host") +
      "\n:host > div { background-color: var(--background); color: var(--foreground); min-height: 100vh; }";
    shadow.appendChild(styleEl);

    // 2. Hoist @property rules to document.head — shadow DOM ignores them;
    //    border utilities break without this (--tw-border-style stays undefined)
    this.injectPropertyRules();

    // 3. Optional: inject Google Fonts into document.head
    this.injectFonts();

    // 4. Mount point — theme class lives here, never on document.documentElement
    const mountPoint = document.createElement("div");
    shadow.appendChild(mountPoint);
    this.mountPoint = mountPoint;

    const theme = this.getAttribute("theme");
    if (theme === "dark") mountPoint.classList.add("dark");

    this.startApp();
  }

  disconnectedCallback() {
    this.stopApp();
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null) {
    if (name === "theme") {
      // Toggle on shadow root mount point — never on document.documentElement
      this.mountPoint?.classList.toggle("dark", value === "dark");
    }
    if (name === "basepath" || name === "api-url") {
      if (this.root) {
        this.stopApp();
        this.startApp();
      }
    }
    // auth-token: getToken closure reads this.getAttribute() live — no remount needed.
  }

  private startApp() {
    if (!this.mountPoint) return;
    try {
      const basepath = this.getAttribute("basepath") || "/";
      const apiUrl = this.getAttribute("api-url");
      const router = getRouter(basepath);
      const getToken = () => this.getAttribute("auth-token");

      this.teardownRouting = syncRouterWithBrowser(router, basepath);
      this.root = ReactDOM.createRoot(this.mountPoint);
      this.root.render(
        <ErrorBoundary mountPoint={this.mountPoint}>
          <QueryClientProvider client={queryClient}>
            <InnerApp
              router={router}
              apiUrl={apiUrl}
              mountPoint={this.mountPoint}
              getToken={getToken}
            />
          </QueryClientProvider>
        </ErrorBoundary>,
      );
    } catch (err) {
      console.error("[your-element-wc] startApp error:", err);
      if (this.shadowRoot) {
        this.shadowRoot.innerHTML = `<pre style="color:red;padding:1rem;font-family:monospace">${err}</pre>`;
      }
    }
  }

  private stopApp() {
    this.teardownRouting?.();
    this.teardownRouting = null;
    this.root?.unmount();
    this.root = null;
    // Do not call queryClient.clear() — the singleton is shared with loaders
  }

  private injectFonts() {
    if (!document.querySelector(`link[href*="fonts.googleapis.com/css2?family=YourFont"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = GOOGLE_FONTS_URL;
      document.head.appendChild(link);
    }
  }

  private injectPropertyRules() {
    if (document.querySelector("[data-your-element-wc-properties]")) return;
    const rules = styles.match(/@property\s+--[\w-]+\s*\{[^}]+\}/gs) ?? [];
    if (!rules.length) return;
    const style = document.createElement("style");
    style.setAttribute("data-your-element-wc-properties", "");
    style.textContent = rules.join("\n");
    document.head.appendChild(style);
  }
}

customElements.define("your-element-wc", YourElementWC);
```

---

## Key decisions

**`getRouter(basepath)` factory with memory history** (not `createRouter` inline):

```ts
// src/router.ts
import { createRouter as createTanStackRouter, createMemoryHistory } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

function resolveInitialEntry(basepath: string): string {
  if (typeof window === "undefined") return "/";
  const { pathname, search } = window.location;
  const stripped =
    basepath !== "/" && pathname.startsWith(basepath)
      ? pathname.slice(basepath.length) || "/"
      : pathname;
  return stripped + search;
}

export function getRouter(basepath = "/") {
  return createTanStackRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [resolveInitialEntry(basepath)] }),
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    context: {},
  });
}
```

Memory history isolates the WC router from the parent app's router — TanStack Router's default browser history would race with the parent app's router for `pushState` and `popstate` events. `syncRouterWithBrowser` then re-bridges URL sync explicitly in one direction at a time.

**`startApp` / `stopApp` split:**
Shadow DOM is attached only once in `connectedCallback`. When `basepath` or `api-url` changes, only `startApp`/`stopApp` are called — the shadow root and style injection are reused. This avoids re-running `attachShadow` (which would throw) and reinserting the style element.

**`auth-token` attribute:**
The parent app passes a JWT via `<your-element-wc auth-token="...">`. The `getToken` closure reads `this.getAttribute("auth-token")` live on each request — no remount when the token rotates. `setTokenGetter` pushes this closure into the `apiClient` singleton so all `fetch` calls pick it up.

**`setBaseUrl` vs `ApiUrlContext`:**
`setBaseUrl` is called synchronously in `InnerApp` before `RouterProvider` renders, so route loaders that call `getBaseUrl()` outside React get the correct URL from the first render. `ApiUrlContext` remains in the tree for components that need it via `useApiUrl()`.

**`styles.replaceAll(":root", ":host")`** — required for Tailwind v4 CSS variable scoping inside shadow root. `@tailwindcss/vite` is used (not `vite-plugin-tailwind-shadowdom`).

**`injectPropertyRules()`** — extracts all `@property` declarations from compiled CSS and inserts them into `document.head` once. Browsers ignore `@property` inside shadow DOM, leaving `--tw-border-style` undefined and all `border-*` utilities rendering with `border-style: none`.

**QueryClient singleton rule:**
TanStack Router loaders call `queryClient.ensureQueryData()` directly on a module-level singleton (outside React). Creating `new QueryClient()` per element splits the cache — loaders prefetch into the singleton while `useQuery` reads from the per-element instance. Always import the same singleton the loaders reference.

**Check for duplicate `QueryClientProvider` in the root route:**

```bash
grep -n "QueryClientProvider" src/routes/__root.tsx
```

If found, remove it. A nested `QueryClientProvider` overrides the one from `main.tsx` for everything inside `<Outlet />`.
