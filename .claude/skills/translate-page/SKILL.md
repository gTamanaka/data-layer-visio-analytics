---
name: translate-page
description: Extracts all hardcoded strings from a React page or component, translates them to all project locales, adds the keys to the messages JSON files, and replaces the strings in the source file with m.key() calls. Use when the user wants to translate or internationalizar a page they built in Portuguese.
argument-hint: [path to the page or component file]
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
---

# Translate Page

You are internationalizing a React component that was built with hardcoded Portuguese strings. You will extract every visible text, translate it to all project locales, register the keys in the messages files, and update the source code to use Paraglide's `m.key()` calls.

## 1. Locate the file

**Argument:** `$ARGUMENTS`

- If a valid file path was provided → use it.
- If empty → ask: *"Qual arquivo você quer traduzir? Informe o caminho, por exemplo: `src/platforms/desktop/pages/home.tsx`"*

## 2. Read the project locales

Read `project.inlang/settings.json` to get the list of `locales` and the `baseLocale`.  
Read all existing message files `messages/{locale}.json` to know which keys already exist — never duplicate them.

## 3. Extract hardcoded strings from the source file

Read the component file and identify **every hardcoded string that is visible to the user**. Include:

- JSX text content: `<h1>Bem-vindo</h1>` → `"Bem-vindo"`
- JSX string attributes that carry user-visible text:
  - `placeholder="Digite o nome"`
  - `title="Fechar"`
  - `aria-label="Menu de navegação"`
  - `alt="Foto do perfil"`
- Template literals with only static text: `` `Olá, mundo` ``

Do **not** extract:
- CSS class names
- `import` paths
- Variable names or object keys
- Strings already wrapped in `m.*()`
- Non-visible attributes (`className`, `id`, `data-*`, `key`, `ref`, `type`, `href`, `src`)
- Empty strings

## 4. Generate key names

For each extracted string, generate a descriptive `snake_case` key name that reflects the **meaning**, not a transliteration of the Portuguese text.

Rules:
- Use English words for the key name (keys are code identifiers, not content)
- Be concise: 2–4 words maximum
- Reflect context when possible (e.g., a title in a user form → `user_form_title`)
- If the same string appears multiple times, reuse the same key
- If a key with the same meaning already exists in `messages/pt.json`, reuse it instead of creating a duplicate

Examples:
| Portuguese string | Generated key |
|---|---|
| `"Bem-vindo ao sistema"` | `welcome_title` |
| `"Digite seu e-mail"` | `email_placeholder` |
| `"Salvar alterações"` | `save_changes` |
| `"Tem certeza que deseja excluir?"` | `delete_confirm_message` |
| `"Carregando..."` | `loading_label` |

## 5. Translate to all locales

For each new key, produce translations for every locale in the project. You know these languages — translate directly without external tools.

Produce a translation map like:
```
welcome_title:
  pt: "Bem-vindo ao sistema"
  en: "Welcome to the system"
  es: "Bienvenido al sistema"
```

For strings with variables (e.g., `"Olá, {name}"`), keep the `{variable}` placeholder in all translations.

## 6. Update the messages files

For each locale, add the new keys to `messages/{locale}.json`. Use Edit with `replace_all: false` to insert the new entries before the closing `}` of the JSON object.

Preserve the existing structure and formatting. Never remove or modify existing keys.

## 7. Update the source component

Apply two changes to the component file:

### 7a. Add the import (if not already present)

Add at the top of the imports section:
```tsx
import { m } from '#/paraglide/messages.js'
```

### 7b. Replace hardcoded strings

For each extracted string, replace it with the corresponding `m.key()` call:

| Location | Before | After |
|---|---|---|
| JSX text | `<h1>Bem-vindo ao sistema</h1>` | `<h1>{m.welcome_title()}</h1>` |
| JSX attribute | `placeholder="Digite seu e-mail"` | `placeholder={m.email_placeholder()}` |
| Template literal | `` title={`Fechar`} `` | `title={m.close_label()}` |

Use Edit to apply each replacement precisely. Do not rewrite the entire file.

## 8. Verify

Run:
```bash
pnpm exec tsc --noEmit
```

Fix any type errors before finishing.

## 9. Report

Tell the user:
- How many keys were added
- The locales that were updated
- A reminder: *"Os textos agora mudam automaticamente com o idioma da página (`document.documentElement.lang`). Para testar em inglês, defina `document.documentElement.lang = 'en'` no console do browser."*
