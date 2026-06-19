# UI Kit Visio

## Design Folders

Each project lives in its own subfolder under `design/`, created with `npm run new-design <nome>`. The structure is:

```
design/<project>/
├── screens.pen   ← protótipo Pencil (copiado do pencil-shadcn.pen)
└── contexto/     ← arquivos de contexto do projeto (regras, dados, fluxos, etc.)
```

## Pencil Design (.pen files)

- **Always invoke `/pencil-design` skill first** when working on any `.pen` file design task. Do NOT start designing without loading the skill.
- **Project screens.pen**: When the active file is `design/<project>/screens.pen`, that file is the target — do NOT switch to `design/pencil-shadcn.pen`.
- **`design/pencil-shadcn.pen`** is the master design system template — only use it directly for design system work.
- **Do NOT use `design/test.pen`** for prototyping — it lacks components and variables.
- **Always use design system components** via `ref` instead of building UI elements from scratch.
- **Always use `$--variable` tokens** for colors, never hardcode hex values.
- Component IDs and variable references are documented in `.claude/skills/pencil-design/components.md` and `variables.md`.
- **Icons**: The design system uses **`lucide`** as `iconFontFamily`. Use `iconFontName` (not `icon`) to set the icon name (e.g., `"bell"`, `"search"`, `"chevron-right"`). Do NOT use `Material Icons` or `Material Symbols Rounded`.
- **Context folder**: Before designing in `design/<project>/screens.pen`, always read all files inside `design/<project>/contexto/` and use them as context (business rules, data models, user flows, etc.).

## Frame → File Naming Convention

Users refer to pages by their **Pencil frame names** (e.g. "blog mobile"). Always auto-resolve to the component file name:

- Remove spaces, use PascalCase, strip accents: `á→a`, `ã→a`, `ç→c`, `é→e`
- Examples: "blog mobile" → `BlogMobile.tsx`, "Página 1" → `Pagina1.tsx`, "Home mobile" → `HomeMobile.tsx`
- In `navigate()` calls, use the file name without extension: `navigate('BlogMobile')`
- **Never ask users to clarify** — resolve silently from the frame name.

## Code Generation (Design → React)

- **Target folder**: When generating code from `design/<project>/screens.pen`, write each frame as a `.tsx` file inside `design/<project>/` — NOT in `src/LocalTester.tsx`. Name the file after the frame (e.g., frame "Página 1" → `Pagina1.tsx`).
- **`src/LocalTester.tsx`** is only for quick one-off tests, not for project screens.
- **Playground**: Run with `npm start` (or `cd playground && npm run dev`). Uses Vite + Tailwind v4.
- **Font**: The playground loads **Inter** via Google Fonts. Always use `font-sans` on root containers.
- **Use existing ui-kit components**: Import from `'ui-kit-visio'` — includes all shadcn/ui components (Button, Input, Label, Textarea, Avatar, etc.). Import icons from `'ui-kit-visio/icons'` (lucide icons).
- **Styling**: Use Tailwind classes only, no inline styles. Use CSS variable colors (`text-foreground`, `bg-muted`, etc.), never hardcode hex values.
- **Input height**: The `Input` component defaults to `h-8` (32px). The design uses 40px inputs — override with `className="h-10"` when needed.
- **Layout**: Prefer `gap-*` for spacing between siblings. Avoid adding extra `border-t`/`border-b` dividers unless explicitly in the design.
