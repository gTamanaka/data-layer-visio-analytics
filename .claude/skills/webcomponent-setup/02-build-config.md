# Fix: `vite.config.wc.ts`

Generate or patch to match this template.

```ts
// vite.config.wc.ts
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    tsconfigPaths({ projects: ["./tsconfig.json"] }),
    // Use @tailwindcss/vite — NOT vite-plugin-tailwind-shadowdom.
    // The :root → :host rewrite is done manually in connectedCallback via replaceAll().
    tailwindcss(),
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    viteReact(),
  ],
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
    // process.env must exist so libraries that reference it don't throw
    "process.env": JSON.stringify({}),
    // OIDC vars are baked in at build time from the CI environment.
    // This is intentional: OIDC authority/client are deployment-time config, not
    // per-mount config. They differ from API URL which IS runtime (element attribute).
    "import.meta.env.VITE_OIDC_AUTHORITY": JSON.stringify(process.env.VITE_OIDC_AUTHORITY ?? ""),
    "import.meta.env.VITE_OIDC_CLIENT_ID": JSON.stringify(process.env.VITE_OIDC_CLIENT_ID ?? ""),
    "import.meta.env.VITE_OIDC_REDIRECT_URI": JSON.stringify(process.env.VITE_OIDC_REDIRECT_URI ?? ""),
  },
  build: {
    lib: {
      entry: "src/main.tsx", // adjust to actual WC entry
      formats: ["es"],
      fileName: "shop-list-wc", // adjust to element name
    },
    outDir: "dist/wc",
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        inlineDynamicImports: true, // collapses all chunks into one file
      },
    },
  },
});
```

Add scripts to `package.json` if missing:

```json
"build:wc": "vite build --config vite.config.wc.ts",
"preview:wc": "pnpm build:wc && cp demo/index.html dist/wc/index.html && npx serve -s dist/wc -l 4000"
```

The `build:wc` script may also include a post-build copy step if the WC is consumed by a sibling app:

```json
"build:wc": "vite build --config vite.config.wc.ts && cp dist/wc/shop-list-wc.js ../backoffice/public/shop-list-wc.js"
```

## Important: `tailwindShadowDom` plugin is NOT used

The skill previously referenced `vite-plugin-tailwind-shadowdom`. This project does not use it. The `:root` → `:host` rewrite is done at runtime in `connectedCallback`:

```ts
styleEl.textContent = styles.replaceAll(":root", ":host") + ...;
```

Do not install or reference `vite-plugin-tailwind-shadowdom`.
