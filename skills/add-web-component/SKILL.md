---
name: add-web-component
description: Use when adding a new external web component (JS bundle loaded via URL) to any project. Asks the user for the URL, discovers how the project loads external scripts, and inserts the load call using the correct pattern.
argument-hint: [optional: URL of the web component JS bundle]
---

# Add Web Component

You are adding an external web component bundle to the project. The project may load external scripts in different ways — your job is to discover the pattern already in use and follow it.

## Workflow

### 1. Get the URL

If `$ARGUMENTS` contains a URL, use it directly. Otherwise, use `AskUserQuestion` to ask:
> "Qual é a URL do web component que você quer adicionar? (ex: https://cdn.example.com/my-wc/my-wc.js)"

### 2. Discover how the project loads external web components

Search the codebase for existing patterns. Look for:

- Dynamic `import(...)` calls with external URLs (e.g. `import(/* @vite-ignore */ 'https://...')`)
- `<script src="...">` or `<script type="module" src="...">` tags in HTML files
- `loadScript(...)` or similar utility calls
- `document.createElement('script')` patterns

Use `Grep` to search for these patterns across the project (exclude `node_modules`).

### 3. Identify the right file and insertion point

From the search results, identify:
- **Which file** contains the existing load calls (e.g. `src/main.tsx`, `index.html`, a loader utility)
- **Where exactly** the new load call should be inserted — follow the same location as the existing ones

Read that file with the `Read` tool before editing.

### 4. Insert the load call

Use the same pattern already in use. Common cases:

| Pattern found | What to insert |
|---|---|
| `import(/* @vite-ignore */ 'https://...')` | `import(/* @vite-ignore */ '<URL>')` |
| `<script type="module" src="...">` in HTML | `<script type="module" src="<URL>"></script>` |
| `<script src="...">` in HTML | `<script src="<URL>"></script>` |
| `loadScript('https://...')` | `loadScript('<URL>')` |

Use the `Edit` tool to insert the new line directly after the last existing load call of the same type.

### 5. Confirm

Tell the user: which file was edited, what was inserted, and at which line.

## Rules

- Never invent a pattern — always mirror what is already in the project.
- Never remove or reorder existing load calls.
- Never hardcode a localhost URL unless the user provides one explicitly.
- Do not modify anything else in the file beyond inserting the new load call.

## Target

$ARGUMENTS
