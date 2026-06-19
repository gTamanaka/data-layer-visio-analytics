---
name: generate-code
description: Use when generating React code from a .pen file design. Reads the design frame, maps components to existing shadcn/ui components in src/components/ui/, and asks where to write the output file.
argument-hint: [frame name or ID to generate code from]
---

# Generate React Code from Pencil Design

You are generating React code from a design in a project's `screens.pen` file, using the project's **shadcn/ui** component library (`src/components/ui/`).

## Workflow

1. **Determine the project folder** — Identify which `design/<project>/screens.pen` is active (from `get_editor_state` or the user's request).
2. **Read context files** — Read all files inside `design/<project>/contexto/` before writing any code. Use them as business context.
3. **Read the design** — Use `batch_get` on the target frame with `readDepth: 5`, `resolveVariables: true`, `resolveInstances: true` to get the full structure.
4. **Take a screenshot** — Use `get_screenshot` on the frame to visually understand the design.
5. **Ask where to write the output** — Before generating code, ask:
   - "Esse código vai **substituir um arquivo existente** ou vai ser um **arquivo novo**?"
   - If replacing: ask which file (`src/pages/`, `src/components/`, etc.)
   - If new: ask the file name and where it should live (`src/pages/` for pages, `src/components/` for reusable components)
   - Derive the default file name from the frame name using PascalCase, no accents (`á→a`, `ã→a`, `ç→c`, `é→e`): "Home Mobile" → `HomeMobile.tsx`
6. **Strip prototype-only shell elements** — Before mapping components, identify and **skip entirely** any element that exists only to simulate the app shell in the prototype. The real project provides its own navigation shell. Elements to omit:
   - **Desktop Sidebar** (`<aside>` / icon-nav column with route items, `navItems` data, sidebar component): skip the element, its data constants, and any imports used only by it.
   - **Top Bar / breadcrumb bar** (global header row with page title or breadcrumb navigation): skip entirely.
   - **Mobile Status Bar** (time + signal/wifi/battery icon row at the top): skip entirely.
   - **Mobile Bottom Bar / Tab Bar** (`bottomBar`, `BottomTabBar`, row of tab icons at the bottom): skip entirely.
   - **Mobile Device Frame** (fixed-size rounded wrapper that simulates a phone, e.g. `w-[375px] h-[812px] rounded-2xl`): skip the frame wrapper, generating only the inner page content as the root element.

   After stripping these, the root element of the generated component should be the **page content area** itself (the scrollable content column, not the outer app shell).

7. **Map components** — **Always prefer shadcn/ui components over custom HTML/divs.** Check `src/components/ui/` for what is already installed. Before using a component not yet installed, run `npx shadcn@latest add @visio/<name>`. Mapping:
   - Card container → `<Card>` + `<CardContent>` (never a plain `<div>` for card surfaces)
   - Input Group → `<Label>` + `<Input>`
   - Textarea Group → `<Label>` + `<Textarea>`
   - Button / link-button / icon-button → `<Button>` with correct `variant` (`default`, `secondary`, `outline`, `ghost`, `destructive`) and `size`
   - Progress bar → `<Progress value={n}>`
   - Avatar/Text → `<Avatar>` + `<AvatarFallback>`
   - Avatar/Image → `<Avatar>` + `<AvatarImage>`
   - Icons → Import from `'lucide-react'` (use `iconFontName` from the design as the icon component name in PascalCase, e.g. `"bell"` → `<Bell />`)
   - Badge / tag → `<Badge>` with correct `variant`
   - Modal / dialog → `<Dialog>` + `<DialogContent>`
   - Tabs → `<Tabs>` + `<TabsList>` + `<TabsTrigger>` + `<TabsContent>`
   - Select → `<Select>` + `<SelectTrigger>` + `<SelectContent>` + `<SelectItem>`
   - Checkbox → `<Checkbox>`
   - Switch → `<Switch>`
   - Separator / divider → `<Separator>`
   - Tooltip → `<Tooltip>` + `<TooltipTrigger>` + `<TooltipContent>`
   - Table → `<Table>` + `<TableHeader>` + `<TableBody>` + `<TableRow>` + `<TableCell>`
8. **Write the code** — Output to the path confirmed in step 5. Import shadcn components from `'#/components/ui/<name>'`, icons from `'lucide-react'`.
9. **Validate** — Compare the screenshot with the generated code structure.

## Output Location

Ask the user before writing. Default suggestions:

| Use case | Default path |
|---|---|
| New page | `src/pages/<FrameName>.tsx` |
| Reusable component | `src/components/<FrameName>.tsx` |
| Replace existing | path of the existing file |

## Code Rules

- **Imports**: shadcn components from `'#/components/ui/<name>'`, icons from `'lucide-react'`.
- **UI-first**: Never build from scratch what shadcn/ui already provides. Raw `<button>`, `<input>`, `<div>` wrappers are only acceptable when no component equivalent exists.
- **Check installed components first**: Look at `src/components/ui/` before using a component. If it's not installed, run `npx shadcn@latest add @visio/<name>` first.
- **Styling**: Tailwind classes only, no inline styles. Use semantic color tokens (`text-foreground`, `bg-muted`, `text-destructive`, etc.), never hardcode hex values.
- **Font**: Add `font-sans` on the root container.
- **Input height**: Design inputs are 40px. The `Input` component defaults to `h-8` (32px). Override with `className="h-10"` when needed.
- **Layout**: Use `gap-*` for spacing. Avoid extra border dividers unless explicit in the design.
- **Navigation**: Use `<Link>` and `useNavigate` from `'@tanstack/react-router'` — never `<a href>`.
- **No hardcoded text**: If the output is a page that will go into `src/pages/`, leave strings as-is for now — user will run `/translate-page` later to extract them.
- **No prototype shell elements**: Never generate sidebar, top bar, bottom bar, mobile status bar, or device frame wrappers. These belong to the app shell, not the page. The generated component starts directly at the page content.

## Available UI Components

The authoritative list: https://design.visio.dev.br/?path=/docs/introduction--docs

Already installed in `src/components/ui/`: badge, button, checkbox, input, label, radio-group, select, sonner, switch, textarea.

For any other component, install via `npx shadcn@latest add @visio/<name>` before writing code that imports it.

## Target

$ARGUMENTS
