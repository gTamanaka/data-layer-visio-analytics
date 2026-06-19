---
name: pencil-design
description: Use when designing screens, dashboards, or prototypes in .pen files using the Pencil MCP. Loads the shadcn design system context, component references, and best practices for this project.
argument-hint: [description of what to design]
---

## Workflow — Follow This Order

1. `get_editor_state(include_schema: false)` — check active file and top-level frames
2. **Read context files** — If the active file is `design/<project>/screens.pen`, read ALL files inside `design/<project>/contexto/` using the `Read` tool. Use their content as context for the design (business rules, data models, user flows, etc.). Skip if the folder is empty.
3. `get_guidelines(topic)` — pick ONE topic relevant to the task: `web-app`, `design-system`, `table`, `landing-page`, `mobile-app`, `slides`
4. `get_variables()` — read design tokens (always use variables, never hardcode colors)
5. `batch_get` with specific component IDs (see reference below) at `readDepth: 2` — inspect only the components you will use
6. `snapshot_layout` — check existing layout before inserting
7. `batch_design` — build the design (max 25 ops per call)
8. `get_screenshot` — validate visually
9. Repeat 7-8 for each section

## Critical Rules

- **Always use `$--variable` tokens** for colors — never hardcode hex values
- **Always set `placeholder: true`** on frames you are actively building — remove when done
- **Max 25 operations per `batch_design` call** — split by logical sections
- **Use `readDepth: 2` max** for `batch_get` to avoid oversized responses
- **Fetch components by ID**, not by broad pattern names — broad patterns return the entire design system
- **Text must have `fill` set** or it will be invisible
- **Never set `width`/`height` without `textGrowth`** on text nodes
- **Prefer `fill_container` and `fit_content`** over hardcoded pixel sizes
- **x/y are ignored in flexbox** — use layout properties to position children

## Component Reference

See [components.md](components.md) for the full component ID reference table.

See [variables.md](variables.md) for all available design tokens.

## Design Task

$ARGUMENTS
