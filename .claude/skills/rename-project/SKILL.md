---
name: rename-project
description: Renames the project from the template default (template-wc / TemplateWC) to a new name chosen by the user. Updates the custom element tag, class name, package name, and all references across the codebase.
argument-hint: [new name in kebab-case, e.g. my-app]
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
---

# Rename Project

You are renaming this project from its template defaults (`template-wc` / `TemplateWC`) to a new name.

## 1. Determine the new name

**Argument:** `$ARGUMENTS`

- If `$ARGUMENTS` is a valid kebab-case name → use it directly.
- If empty or invalid → ask: *"Qual será o nome do projeto? Use letras minúsculas e hífens, por exemplo: `meu-app` ou `painel-vendas`. O nome precisa ter pelo menos um hífen pois é uma exigência dos custom elements do browser."*

### Validation rules
- Only lowercase letters, numbers, and hyphens
- Must contain **at least one hyphen** (browser requirement for custom elements)
- Must not start or end with a hyphen
- If invalid, explain the rule and ask again

## 2. Derive all name variants

From the kebab name (e.g. `meu-app`), derive:

| Variant | Rule | Example |
|---|---|---|
| kebab | as provided | `meu-app` |
| PascalCase | split by `-`, capitalize each word, join | `MeuApp` |
| data-attribute | `data-{kebab}-properties` | `data-meu-app-properties` |

## 3. Find all occurrences

Run Grep to find every file that contains any of the old names — do not rely on a hardcoded list:

```
Grep pattern: template-wc   (files_with_matches)
Grep pattern: TemplateWC    (files_with_matches)
Grep pattern: data-template-wc-properties   (files_with_matches)
```

Exclude: `node_modules/`, `.git/`, `.husky/pre-push`, `pnpm-lock.yaml`, `*.pen`

## 4. Apply replacements

For each file found, read it and apply **all three replacements** using Edit with `replace_all: true`:

1. `data-template-wc-properties` → `data-{new-kebab}-properties`  
   *(must run before the generic `template-wc` replacement to avoid partial matches)*
2. `template-wc` → `{new-kebab}`
3. `TemplateWC` → `{new-PascalCase}`

Apply to all files found — expected targets include:
- `package.json`
- `src/main.tsx`
- `vite.config.ts`
- `index.html`
- `CLAUDE.md`
- `README.md`
- `nginx.conf` (the `try_files` fallback references `template-wc.js`)
- `.cta.json` (if present)

## 5. Verify

Run:
```bash
pnpm exec tsc --noEmit
```

Fix any type errors before finishing.

## 6. Report

Tell the user:
- The new custom element tag: `<{new-kebab}>`
- The new class name: `{new-PascalCase}`
- Which files were updated
- Reminder: *"O build de produção vai gerar o arquivo `{new-kebab}.js`. Atualize a tag no HTML do projeto que embute este componente."*
