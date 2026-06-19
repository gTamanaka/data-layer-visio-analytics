---
name: api-routes
description: Generates or updates typed API route files and TanStack Query hooks from a Swagger/OpenAPI or Markdown spec. Use when the user wants to create, add, or sync API endpoints to use in the frontend.
argument-hint: [path to swagger/openapi or markdown spec file]
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
---

# API Routes Generator

You are generating or updating typed TypeScript files for this React + TanStack Query project. Each file covers one API resource and exports: TypeScript types, `request()` calls grouped in an `api` object, query key factories, and ready-to-use React Query hooks.

## 1. Locate the spec file

**Argument:** `$ARGUMENTS`

- If `$ARGUMENTS` contains a file path → read that file directly.
- If `$ARGUMENTS` is empty or not a recognizable path → search first, then ask:
  1. Run `Glob` for: `**/*.swagger.json`, `**/swagger.json`, `**/openapi.json`, `**/*.openapi.{json,yaml,yml}`, `docs/**/*.{md,yaml,yml,json}`
  2. Run `Grep` for files containing `openapi:` or `swagger:` anywhere in `docs/` and project root
  3. If matches found, present the list and ask: *"Qual arquivo deseja usar como referência para gerar as rotas?"*
  4. If nothing found, ask: *"Não encontrei nenhum arquivo de spec. Qual é o caminho do seu arquivo Swagger, OpenAPI ou Markdown com a descrição dos endpoints?"*

## 2. Parse the spec

### Swagger / OpenAPI (JSON or YAML)

For each `paths` entry, extract:
- HTTP method (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`)
- Path string (e.g., `/users/{id}`)
- Path and query parameters with their types
- Request body schema (POST/PUT/PATCH)
- Success response schema (200 or 201)
- `operationId` or `summary` for naming hints

Group paths by the first non-parameter path segment (e.g., `/users`, `/users/{id}`, `/users/{id}/orders` → group `users`).

### Markdown spec

Look for patterns like:
- `## GET /users` or `### POST /users/{id}`
- Tables or lists describing request/response fields
- JSON code blocks as examples

Infer TypeScript types from examples and field descriptions. Use `unknown` only when the shape is truly ambiguous.

## 3. Detect mode: create or update

Before writing anything, check if `src/api/routes/` already exists and contains files:

```
Glob: src/api/routes/*.ts
```

### If no existing files → **Create mode**

Generate all resource files from scratch using the template in section 4.

### If files already exist → **Update mode**

For each resource group from the spec:

1. **Read the existing file** (if it exists for that resource).
2. **Compare spec vs file** and identify:
   - **New endpoints** in spec not in the file → add the corresponding function and hook.
   - **Changed types** (field added, removed, or renamed in request/response schema) → update the type definition.
   - **Removed endpoints** in spec that exist in the file → warn the user before removing:
     *"O endpoint `DELETE /users/{id}` foi removido do spec. Posso remover `usersApi.remove` e `useDeleteUser` do arquivo? Isso pode quebrar componentes que os usam."*
     Only remove after explicit confirmation.
   - **Unchanged endpoints** → leave exactly as-is, including any custom logic the developer may have added.
3. Use `Edit` (not `Write`) to apply surgical changes — never rewrite the whole file unless it is being created for the first time.

**Preservation rule:** anything between `// ─── Custom ───` markers or after the generated sections must never be touched.

## 4. Generate the files

For each resource group, write (create mode) or edit (update mode) `src/api/routes/<resource>.ts` following this exact structure:

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { request } from '#/api'

// ─── Types ───────────────────────────────────────────────────────────────────

export type Resource = {
  id: string
  // other fields from spec
}

// Include only when POST/PUT/PATCH exist in the spec
export type CreateResourceInput = {
  // required fields for creation
}

export type UpdateResourceInput = Partial<CreateResourceInput>

// ─── API calls ───────────────────────────────────────────────────────────────

export const resourceApi = {
  list:    ()                             => request<Resource[]>('/resource'),
  getById: (id: string)                   => request<Resource>(`/resource/${id}`),
  create:  (data: CreateResourceInput)    => request<Resource>('/resource', { method: 'POST', body: data }),
  update:  (id: string, data: UpdateResourceInput) => request<Resource>(`/resource/${id}`, { method: 'PUT', body: data }),
  remove:  (id: string)                   => request<void>(`/resource/${id}`, { method: 'DELETE' }),
}

// ─── Query keys ──────────────────────────────────────────────────────────────

export const resourceKeys = {
  all:    ['resource'] as const,
  detail: (id: string) => ['resource', id] as const,
}

// ─── Hooks ───────────────────────────────────────────────────────────────────

export function useResources() {
  return useQuery({ queryKey: resourceKeys.all, queryFn: resourceApi.list })
}

export function useResource(id: string) {
  return useQuery({ queryKey: resourceKeys.detail(id), queryFn: () => resourceApi.getById(id) })
}

export function useCreateResource() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: resourceApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: resourceKeys.all }),
  })
}

export function useUpdateResource() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateResourceInput }) =>
      resourceApi.update(id, data),
    onSuccess: (_result, { id }) => {
      qc.invalidateQueries({ queryKey: resourceKeys.all })
      qc.invalidateQueries({ queryKey: resourceKeys.detail(id) })
    },
  })
}

export function useDeleteResource() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: resourceApi.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: resourceKeys.all }),
  })
}
```

### Rules (apply in both create and update mode)

**Only generate what exists in the spec.** No DELETE in spec → no `remove` or `useDeleteResource`.

**Non-REST endpoints** (e.g., `POST /reports/export`) get descriptive names:
```typescript
export const reportsApi = {
  export: (filters: ExportFilters) => request<Blob>('/reports/export', { method: 'POST', body: filters }),
}
export function useExportReport() {
  return useMutation({ mutationFn: reportsApi.export })
}
```

**Query parameters** use URLSearchParams:
```typescript
list: (params?: { page?: number; limit?: number; search?: string }) => {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params ?? {}).filter(([, v]) => v !== undefined)) as Record<string, string>
  ).toString()
  return request<PaginatedResult<Resource>>(`/resource${qs ? `?${qs}` : ''}`)
}
```

**Paginated responses** get a typed wrapper:
```typescript
export type PaginatedResult<T> = {
  data: T[]
  total: number
  page: number
  limit: number
}
```

**ID types:** use `string` unless spec specifies integer → use `number`.

**Path parameters** from spec (e.g., `{userId}`) become function parameters.

**Never use `any`** — use `unknown` when the shape is unspecified.

**Update inputs** default to `Partial<CreateInput>` unless the spec marks fields as required for updates.

## 5. Update the barrel

After writing all route files, update (or create) `src/api/routes/index.ts`:

```typescript
export * from './resource1'
export * from './resource2'
```

## 6. Verify

Run:
```bash
pnpm exec tsc --noEmit
```

Fix any type errors before finishing.

## 7. Report to the user

Summarize in plain language:
- Which files were created or updated
- Which hooks are now available (e.g., `useUsers()`, `useCreateUser()`)
- A short usage example for the most common read hook:

```tsx
import { useUsers } from '#/api/routes/users'

function MyPage() {
  const { data: users, isPending } = useUsers()
  if (isPending) return <p>Carregando...</p>
  return <ul>{users?.map(u => <li key={u.id}>{u.name}</li>)}</ul>
}
```
