---
name: add-route
description: Creates a new page and its route in TanStack Router. Use when the user wants to add a new page to the app, create a route, or navigate between pages. Guides the user with plain-language questions to determine the URL structure, dynamic parameters, and whether a shared layout is needed.
argument-hint: [page name or description]
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
---

# Add Route

You are creating a new page and wiring it to TanStack Router's file-based routing system. The project uses memory history — routes in `src/routes/` are picked up automatically by the Vite plugin, no manual registration needed.

## 1. Gather information

Read the argument: `$ARGUMENTS`

Use any information already provided. Then scan the existing routes and pages before asking anything:

```
Glob: src/routes/**/*.tsx   (existing routes — exclude __root.tsx and routeTree.gen.ts)
Glob: src/pages/*.tsx       (existing page components)
```

Then ask the user the three questions below **in a single message**. Use the existing routes list to make the questions concrete. Do not use technical routing jargon — use the examples below as written.

---

### Pergunta 1 — O que essa página mostra?

> *"Essa página vai mostrar:*
> *a) Uma lista de itens (ex: lista de pedidos, lista de clientes)*
> *b) Os detalhes de um item específico (ex: ao clicar em um pedido, ver os dados dele)*
> *c) Uma página independente (ex: dashboard, formulário de criação, configurações)"*

- **a) Lista ou c) Independente** → URL sem parâmetro dinâmico
- **b) Detalhes de um item** → URL com parâmetro dinâmico (`$id`). Perguntar: *"Qual é o nome do item? (ex: pedido, cliente, produto)"* para nomear bem o parâmetro.

---

### Pergunta 2 — Ela faz parte de uma área já existente?

Mostre as rotas atuais encontradas no Glob. Exemplo de como perguntar:

> *"Já existem estas páginas no app: `/` (home), `/pedidos`. Essa nova página faz parte de alguma dessas áreas ou é uma área nova?*
> *Por exemplo: se for a página de detalhe de um pedido, ela faria parte de `/pedidos`."*

- **Faz parte de uma área existente** → URL hierárquica (ex: `/pedidos/$id`, `/pedidos/novo`)
- **Área nova** → URL raiz nova (ex: `/clientes`)

---

### Pergunta 3 — Compartilha uma estrutura visual com outras páginas?

> *"Essa página vai ter algum elemento fixo em comum com outras páginas, como um menu lateral, abas ou cabeçalho próprio?*
> *Exemplo: uma área de 'Configurações' com abas para 'Perfil', 'Segurança' e 'Notificações' — todas as abas compartilham o mesmo menu.*
> *Se sim, quais outras páginas fariam parte desse grupo?"*

- **Sim** → criar layout route com `<Outlet />` (ver seção 4B)
- **Não** → route simples (ver seção 4A)

---

### Pergunta 4 — A página vai ter abas, filtros ou paginação?

> *"Essa página vai ter algum desses elementos?*
> *- **Abas** (ex: 'Todos', 'Ativos', 'Histórico')*
> *- **Filtros** (ex: campo de busca, filtro por status)*
> *- **Paginação** (ex: 'Página 1 de 10')*
> *- **Modal aberto por link** (ex: botão 'Novo' que abre um formulário e o link pode ser compartilhado)*
>
> *Se sim, esses elementos vão usar a URL para funcionar — assim o botão de voltar e copiar o link funcionam corretamente."*

- **Sim** → anotar quais params serão necessários para gerar o `validateSearch` na rota (ver seção 4C)
- **Não** → rota simples sem `validateSearch`

---

## 2. Derive file names

A partir das respostas, determine o tipo de rota e derive os nomes:

| Tipo | URL exemplo | Route file | Page file | Component |
|---|---|---|---|---|
| Simples | `/clientes` | `src/routes/clientes.tsx` | `src/pages/clientes.tsx` | `Clientes` |
| Sub-rota | `/pedidos/novo` | `src/routes/pedidos/novo.tsx` | `src/pages/pedidos-novo.tsx` | `PedidosNovo` |
| Dinâmica | `/pedidos/$id` | `src/routes/pedidos/$id.tsx` | `src/pages/pedido-detalhe.tsx` | `PedidoDetalhe` |
| Dinâmica aninhada | `/pedidos/$id/editar` | `src/routes/pedidos/$id/editar.tsx` | `src/pages/pedido-editar.tsx` | `PedidoEditar` |
| Layout pai | `/configuracoes` | `src/routes/configuracoes.tsx` | `src/pages/configuracoes-layout.tsx` | `ConfiguracoesLayout` |
| Filho de layout | `/configuracoes/perfil` | `src/routes/configuracoes/perfil.tsx` | `src/pages/configuracoes-perfil.tsx` | `ConfiguracoesPerfil` |

**Regras de nomenclatura:**
- Route file: espelha os segmentos da URL dentro de `src/routes/`
- Page file: kebab-case dos segmentos não-parâmetro, segmentos de parâmetro viram sufixo descritivo (`detalhe`, `editar`)
- A string em `createFileRoute` deve ser idêntica ao caminho relativo do arquivo em `src/routes/`, com `/` como separador

## 3. Create page components (if needed)

Verifique se `src/pages/` já tem um componente adequado. Se existir, use-o. Se não, crie.

**Página simples:**
```tsx
export function Clientes() {
  return (
    <div className="p-4 md:p-8">
      <h1 className="text-2xl font-semibold">Clientes</h1>
    </div>
  )
}
```

**Página com parâmetro dinâmico** — importe `Route` para acessar o parâmetro:
```tsx
import { Route } from '#/routes/pedidos/$id'

export function PedidoDetalhe() {
  const { id } = Route.useParams()

  return (
    <div className="p-4 md:p-8">
      <h1 className="text-2xl font-semibold">Pedido {id}</h1>
    </div>
  )
}
```

**Layout com filhos** — use `<Outlet />` para renderizar a página filha ativa:
```tsx
import { Outlet } from '@tanstack/react-router'
import { Link } from '@tanstack/react-router'

export function ConfiguracoesLayout() {
  return (
    <div className="p-4 md:p-8">
      <h1 className="text-2xl font-semibold">Configurações</h1>
      <nav className="flex gap-4 border-b mb-6">
        <Link to="/configuracoes/perfil">Perfil</Link>
        <Link to="/configuracoes/seguranca">Segurança</Link>
      </nav>
      <Outlet />
    </div>
  )
}
```

## 4. Create route files

Create `src/routes/{path}.tsx`. Se diretórios intermediários não existirem, crie-os.

### 4A — Route simples ou dinâmica

```tsx
import { createFileRoute } from '@tanstack/react-router'
import { Clientes } from '#/pages/clientes'

export const Route = createFileRoute('/clientes')({
  component: Clientes,
})
```

```tsx
import { createFileRoute } from '@tanstack/react-router'
import { PedidoDetalhe } from '#/pages/pedido-detalhe'

export const Route = createFileRoute('/pedidos/$id')({
  component: PedidoDetalhe,
})
```

### 4B — Layout route (página pai com filhos)

O arquivo pai usa `<Outlet />` e os filhos são arquivos separados dentro do mesmo diretório:

```
src/routes/configuracoes.tsx          ← layout pai, renderiza em /configuracoes
src/routes/configuracoes/perfil.tsx   ← filho, renderiza em /configuracoes/perfil
src/routes/configuracoes/seguranca.tsx
```

Route pai:
```tsx
import { createFileRoute } from '@tanstack/react-router'
import { ConfiguracoesLayout } from '#/pages/configuracoes-layout'

export const Route = createFileRoute('/configuracoes')({
  component: ConfiguracoesLayout,
})
```

Route filha:
```tsx
import { createFileRoute } from '@tanstack/react-router'
import { ConfiguracoesPerfil } from '#/pages/configuracoes-perfil'

export const Route = createFileRoute('/configuracoes/perfil')({
  component: ConfiguracoesPerfil,
})
```

### 4C — Rota com search params (abas, filtros, paginação, modal)

Se a pergunta 4 for positiva, adicione `validateSearch` à rota com os params identificados:

```tsx
import { createFileRoute } from '@tanstack/react-router'
import { Pedidos } from '#/pages/pedidos'

export const Route = createFileRoute('/pedidos')({
  validateSearch: (search: Record<string, unknown>) => ({
    // inclua apenas os params que a página realmente usa:
    aba:    (search.aba    as string) ?? 'todos',  // para abas
    busca:  (search.busca  as string) ?? '',        // para filtro de texto
    status: (search.status as string) ?? '',        // para filtro de status
    pagina: Number(search.pagina)     || 1,         // para paginação
    modal:  (search.modal  as string) ?? '',        // para modal por link
  }),
  component: Pedidos,
})
```

E o componente da página já recebe o hook para ler e navegar:

```tsx
import { Route } from '#/routes/pedidos'
import { useNavigate } from '@tanstack/react-router'

export function Pedidos() {
  const { aba, busca, pagina } = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })

  const mudarAba = (novaAba: string) =>
    navigate({ search: (prev) => ({ ...prev, aba: novaAba, pagina: 1 }) })

  return (
    <div className="p-4 md:p-8">
      <h1 className="text-2xl font-semibold">Pedidos</h1>
      {/* conteúdo será preenchido pelo usuário */}
    </div>
  )
}
```

## 5. Verify

```bash
pnpm exec tsc --noEmit
```

Corrija erros de tipo antes de finalizar.

## 6. Report

Informe ao usuário:
- O endereço (URL) da nova página
- Os arquivos criados
- Como criar um link para ela:

```tsx
import { Link } from '@tanstack/react-router'

<Link to="/clientes">Ver clientes</Link>
<Link to="/pedidos/$id" params={{ id: pedido.id }}>Ver pedido</Link>
```

- Como navegar por código:

```tsx
import { useNavigate } from '@tanstack/react-router'

const navigate = useNavigate()
navigate({ to: '/clientes' })
navigate({ to: '/pedidos/$id', params: { id: '123' } })
```
