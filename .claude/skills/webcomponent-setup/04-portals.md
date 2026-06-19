# Fix: Portal Container Context

Create `src/shared/ui/portal-container-context.ts` if missing:

```ts
// src/shared/ui/portal-container-context.ts
import { createContext, useContext } from "react";

export const PortalContainerContext = createContext<HTMLElement | null>(null);

export function usePortalContainer() {
  return useContext(PortalContainerContext);
}
```

## Patch Radix portal wrappers

Every shadcn component that uses a Radix `Portal` primitive must be patched. The pattern is identical for all of them.

**Pattern — apply to each component listed below:**

```tsx
// Before (default shadcn):
function DropdownMenuPortal({ ...props }) {
  return <DropdownMenuPrimitive.Portal {...props} />
}

// After (patched for shadow DOM):
import { usePortalContainer } from "#/shared/ui/portal-container-context"

function DropdownMenuPortal({
  container,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  const portalContainer = usePortalContainer()
  return (
    <DropdownMenuPrimitive.Portal
      container={container ?? portalContainer}
      {...props}
    />
  )
}
```

**Components to patch** — check each file in `src/components/ui/`:

| File | Portal primitive to patch |
|---|---|
| `dropdown-menu.tsx` | `DropdownMenuPrimitive.Portal` |
| `dialog.tsx` | `DialogPrimitive.Portal` |
| `sheet.tsx` | `SheetPrimitive.Portal` (if it wraps `DialogPrimitive`) |
| `select.tsx` | `SelectPrimitive.Portal` |
| `alert-dialog.tsx` | `AlertDialogPrimitive.Portal` |
| `popover.tsx` | `PopoverPrimitive.Portal` |
| `tooltip.tsx` | `TooltipPrimitive.Portal` (if one exists) |

**Sonner is NOT in this list.** Sonner v2 renders the toast list in-place in the React tree — it does not use `createPortal` or append to `document.body`. Confirmed by reading `node_modules/sonner/dist/index.js`: `ReactDOM` is imported only for `flushSync`. The `container` prop does not exist in sonner v2 types or implementation. Place `<Toaster />` inside the React tree (e.g. in the root route component) and it will render inside the shadow DOM automatically.
