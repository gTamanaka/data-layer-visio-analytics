# Setup — Install Event Tracking in a New Tool

> **Use this only for projects without tracking.** If `src/tracking/` already exists, run `/tracking update` instead.

Sets up Visio Mixpanel tracking in a web component Tool project from scratch.

> **If you cannot determine any required information from the code, ask the user before continuing.**

## Step 1 — Read Context

Load `../3-mixpanel-tracking-general/references/mixpanel-event-catalog.md`, `../3-mixpanel-tracking-general/references/mixpanel-tracking-rules.md`, and `references/index.ts` before proceeding.

## Step 2 — Gather Config

### TOOL_NAME
- Read the `name` field from `package.json`
- Remove the `-wc` suffix if present (e.g., `user-profile-wc` → `user-profile`)
- Convert to `snake_case` (e.g., `user-profile` → `user_profile`)
- Never use a `visio_` prefix
- If ambiguous, ask the user: *"What is the tool name in snake_case? (e.g., `user_profile`)"*

### APP_VERSION
- Read the `version` field from `package.json`

### shop_context
Follow this decision tree:

1. Read `src/api/auth.ts` — does the JWT payload contain shop/brand fields (e.g., `shop`, `shopSlug`, `brand`)?
2. Read files in `src/routes/` — does any route have a `storeId`, `shopId`, or `shopSlug` param?
3. Read files in `src/routes/` — does any route have a `groupId` or `brandId` param?

| Situation | shop_context | shop | brand_name |
|---|---|---|---|
| Route with storeId/shopId, JWT with shop | `"shop"` | value from param/JWT | value from JWT or null |
| Route with groupId/brandId, no shopId | `"brand"` | null | value from param/JWT |
| Tool manages multiple shops / no shop param | `"platform"` | null | null |

**If you cannot determine it**, ask: *"Is this tool scoped to a single store (`shop`), a brand (`brand`), or does it manage multiple stores (`platform`)?"*

If `"shop"` or `"brand"`: identify where `shop` and `brand_name` values come from (route param, JWT, React context) to use in `getShopContext`.

## Step 3 — Create `src/tracking/index.ts`

Copy `references/index.ts` verbatim, including the `@tracking-context-version` comment at the top. Do not modify.

## Step 4 — Create `src/tracking/useVisioTracking.ts`

Fill in TOOL_NAME, APP_VERSION, and `getShopContext` from step 2:

```ts
import { useMemo } from 'react'
import { createVisioTracking } from './index'

const TOOL_NAME = 'REPLACE_ME'
const APP_VERSION = 'REPLACE_ME'

export function useVisioTracking() {
  return useMemo(
    () =>
      createVisioTracking({
        tool_name: TOOL_NAME,
        app_version: APP_VERSION,
        getShopContext: () => ({
          shop_context: 'platform', // 'shop' | 'brand' | 'platform'
          shop: null,
          brand_name: null,
        }),
      }),
    []
  )
}
```

For `"shop"` context with dynamic data (e.g., route param or React context), adapt based on the data source:

```ts
// Example: shop comes from a React context
export function useVisioTracking() {
  const { currentShop } = useShopContext()
  return useMemo(
    () =>
      createVisioTracking({
        tool_name: TOOL_NAME,
        app_version: APP_VERSION,
        getShopContext: () => ({
          shop_context: 'shop',
          shop: currentShop?.slug ?? null,
          brand_name: currentShop?.brands ?? null,
        }),
      }),
    [currentShop]
  )
}
```

## Step 5 — Create `src/tracking/usePageTracking.ts`

First, list all route files in `src/routes/` and read their `createFileRoute(...)` to map every URL pattern. Create one `if` per route returning a `snake_case` name.

`page_view` is sent via `CustomEvent` on `window` (not via `window.mixpanel`) — the Shell listens and decides what to do:

```ts
import { useEffect } from 'react'
import { useRouterState } from '@tanstack/react-router'

function getSectionFromPath(pathname: string): string {
  // One case per route — snake_case, no dynamic params
  // Example: '/store/$storeId' → if (pathname.includes('/store/')) return 'store_profile'
  if (pathname.includes('REPLACE')) return 'REPLACE'
  return 'home'
}

export function usePageTracking() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('wc_page_view', {
        detail: {
          page_path: pathname,
          page_title: document.title,
          tool_section: getSectionFromPath(pathname),
        },
      })
    )
  }, [pathname])
}
```

**If section names are not obvious**, ask the user: *"How do you want to name the section for route `/store/$storeId` in tracking? (e.g., `store_profile`)"*

## Step 6 — Wire Up

**Root route** (`src/routes/__root.tsx`):

```ts
import { usePageTracking } from '#/tracking/usePageTracking'

function RootComponent() {
  usePageTracking()
  // ...
}
```

## Step 7 — Verify

- `TOOL_NAME` is snake_case, no `visio_` prefix, no `_wc` suffix
- `APP_VERSION` matches package.json
- `getSectionFromPath` has a case for every route in `src/routes/` (except `__root`)

### Usage pattern in components

Let the developer know that tracking is done like this in any component:

```ts
import { useVisioTracking } from '#/tracking/useVisioTracking'

const tracking = useVisioTracking()

// Typed events — 'tool_section' must be snake_case
tracking.trackButtonClick('section_name', { button: 'save', action: 'save_form' })
tracking.trackCardClick('section_name', { card_type: 'client', card_id: id })
tracking.trackFormSubmit('section_name', { form_name: 'signup', form_result: 'success' })

// All available events and their props are in src/tracking/index.ts
```

`page_view` is automatic — it does not need to be called manually.
