---
name: adjust-prototype-code
description: Use when adapting code generated from a .pen prototype into this project. Installs any missing shadcn components, fixes imports, fixes scroll issues, and ensures shadcn components are used correctly.
argument-hint: [file path or component name to adjust]
---

# Adjust Prototype Code

You are adapting a React component generated from a Pencil prototype (in the `design/` folder) into the `src/` project. Apply the adjustments below in order.

## 0 — Install Missing shadcn Components (mandatory pre-flight)

Before touching any import or JSX, audit which shadcn components the prototype uses and ensure every one of them exists locally.

**Steps:**

1. List every component the prototype references (from `ui-kit-visio` imports and any JSX patterns you plan to replace in Step 3).
2. For each component, check whether the file already exists:
   ```
   src/components/ui/<component-name>.tsx
   ```
3. **If it does not exist, install it before proceeding:**
   ```bash
   npx shadcn@latest add @visio/<component-name>
   ```
4. Repeat for every missing component. Do not skip ahead to Step 1 until all required components are installed.

**Available components** are listed in the Visio design system docs:
👉 https://design.visio.dev.br/?path=/docs/introduction--docs

Use the docs to confirm the exact component name (e.g. `button`, `card`, `avatar`) before running the install command. If a component exists in the docs but not locally, install it. If it does not exist in the docs either, implement it manually as a one-off — do not invent an `@visio/` registry name.

---

## 1 — Fix Imports

Prototype code imports from `'ui-kit-visio'` and `'ui-kit-visio/icons'`. In this project, use local paths instead:

| Prototype import | Project import |
|---|---|
| `import { X } from 'ui-kit-visio'` | `import { X } from '#/components/ui/<name>'` |
| `import { X } from 'ui-kit-visio/icons'` | `import { X } from 'lucide-react'` |

- Each shadcn component lives in its own file under `src/components/ui/`. By this point (after Step 0) every needed file must already exist.
- Icon names are the same between `ui-kit-visio/icons` and `lucide-react` — no renaming needed.

## 2 — Fix Scroll

Prototype code often produces double scrollbars when rendered inside the web component. Apply this rule to every scrollable layout:

- Any `flex` or `flex flex-col` container that fills the viewport must have `overflow-hidden` **and** a fixed height (`h-screen`, `h-full`, etc.).
- Any **flex child** with `overflow-y-auto` or `overflow-x-auto` must also have `min-h-0` (vertical scroll) or `min-w-0` (horizontal scroll). Without it, the flex child grows beyond its parent and causes a second browser scroll.

```tsx
// ✅ correct
<div className="flex flex-col h-screen overflow-hidden">
  <main className="flex-1 min-h-0 overflow-y-auto">...</main>
</div>

// ❌ wrong — missing min-h-0
<div className="flex flex-col h-screen overflow-hidden">
  <main className="flex-1 overflow-y-auto">...</main>
</div>
```

## 3 — Use shadcn Components

Review the JSX and replace manual HTML with shadcn equivalents wherever available. Common cases from prototype output:

| Manual pattern | shadcn replacement |
|---|---|
| `<button className="...rounded-md border...">` | `<Button variant="outline">` |
| `<button className="...bg-primary...">` | `<Button>` |
| `<button className="...variant-secondary...">` | `<Button variant="secondary">` |
| Custom checkbox `<div>` with `<Check />` icon | `<Checkbox>` from `#/components/ui/checkbox` |
| Custom progress bar `<div style={{ width: X% }}>` | `<Progress value={X}>` from `#/components/ui/progress` |
| Custom badge `<span className="rounded-full...">` | `<Badge>` from `#/components/ui/badge` |
| Custom avatar initials `<div className="rounded-full...">` | `<Avatar><AvatarFallback>` |

- Do NOT replace custom UI that has no shadcn equivalent, or where the design requires a one-off style the component can't accommodate.
- Keep `className` overrides on shadcn components when needed for sizing or spacing.

## 4 — Remove Prototype-Only UI

Some elements exist only to simulate the app shell in the prototype and must be removed when integrating into the real project:

- **Desktop Sidebar** (`<Sidebar>` / `<aside>` with nav icons): the real app provides its own navigation shell — delete the component definition, its data (`navItems`), its usage in the JSX, and any imports that become unused as a result.
- **Mobile Status Bar** (time + signal/wifi/battery icons row): remove the component and its usage.
- **Mobile Device Frame** (`w-[375px] h-[812px] rounded-2xl ...` wrapper): remove the outer frame and the centering wrapper, keeping only the inner content as the root element.

## Target

$ARGUMENTS
