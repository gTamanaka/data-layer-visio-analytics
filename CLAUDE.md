# CLAUDE.md

## Onboarding — primeira vez no projeto

**Ao iniciar qualquer conversa**, leia o campo `name` em `package.json` antes de responder.

Se o valor for `"template-wc"`, o projeto ainda não foi configurado. Mostre esta mensagem como primeira resposta, antes de qualquer outra coisa:

---

Olá! Parece que você está usando o template pela primeira vez. Antes de começar, recomendo seguir estes passos:

**1. Instale as dependências** (se ainda não fez):
```bash
pnpm install
```

**2. Renomeie o projeto** — o template vem com o nome genérico `template-wc`. Para trocar pelo nome do seu projeto:
```
/rename-project
```

**3. Leia o README** para entender o fluxo completo de desenvolvimento: [README.md](README.md)

Depois disso é só me pedir o que precisar!

---

Se o `name` em `package.json` for qualquer outro valor, o projeto já foi configurado — siga normalmente sem mostrar essa mensagem.

## Projeto

Template de web component React com TanStack Router, Tailwind CSS e shadcn/ui.
O componente é registrado como `<template-wc>` e roda dentro de Shadow DOM.

## Estrutura

- `src/pages/` — páginas da aplicação (uma por rota, responsivas via Tailwind)
- `src/components/ui/` — componentes shadcn
- `src/shared/hooks/` — hooks compartilhados (`useIsMobile` disponível quando JS precisar detectar o tamanho da tela)
- `src/shared/ui/` — contextos de portal e tema (Shadow DOM)
- `src/api/` — infraestrutura HTTP: `client.ts`, `query.ts`, `index.ts`
- `src/api/routes/` — rotas de API por recurso, geradas pelo `/api-routes`
- `src/routes/` — rotas TanStack (file-based)
- `src/main.tsx` — web component class (`TemplateWC`)

## Componentes UI

Este projeto usa o design system Visio (shadcn). **Sempre use componentes shadcn** para qualquer elemento de interface — nunca construa do zero com HTML puro o que o design system já oferece.

### Regra obrigatória antes de escrever qualquer componente

1. Verifique se o componente já existe em `src/components/ui/<nome>.tsx`
2. Se não existir, **instale antes de escrever o código**:
   ```bash
   npx shadcn@latest add @visio/<nome-do-componente>
   ```
3. A lista completa de componentes disponíveis: https://design.visio.dev.br/?path=/docs/introduction--docs

Exemplos de componentes disponíveis: `button`, `input`, `label`, `textarea`, `select`, `checkbox`, `switch`, `badge`, `card`, `dialog`, `sheet`, `table`, `tabs`, `avatar`, `separator`, `tooltip`, `progress`, `skeleton`, e muitos outros.

Nunca invente um nome de componente — consulte a lista antes de instalar.

## Formulários e feedback

### Padrão base

Use inputs controlados com `useState`, conecte ao hook de mutation da API, e mostre o feedback inline — sem bibliotecas adicionais.

```tsx
import { useState } from 'react'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { useCreateCliente } from '#/api/routes/clientes'
import { ApiError } from '#/api'

export function FormularioCriarCliente() {
  const [nome, setNome]   = useState('')
  const [email, setEmail] = useState('')
  const [erro, setErro]   = useState('')
  const [sucesso, setSucesso] = useState(false)

  const criar = useCreateCliente()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setSucesso(false)

    criar.mutate({ nome, email }, {
      onSuccess: () => {
        setSucesso(true)
        setNome('')
        setEmail('')
      },
      onError: (error) => {
        setErro(
          error instanceof ApiError
            ? (error.body as { message?: string })?.message ?? 'Erro ao salvar'
            : 'Erro inesperado'
        )
      },
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-md">
      <Input
        value={nome}
        onChange={e => setNome(e.target.value)}
        placeholder="Nome"
        required
      />
      <Input
        type="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        placeholder="E-mail"
        required
      />

      {sucesso && <p className="text-sm text-green-600">Cliente criado com sucesso!</p>}
      {erro    && <p className="text-sm text-destructive">{erro}</p>}

      <Button type="submit" disabled={criar.isPending}>
        {criar.isPending ? 'Salvando...' : 'Criar cliente'}
      </Button>
    </form>
  )
}
```

### Regras obrigatórias

- **Sempre** desabilite o botão durante `isPending` para evitar envios duplos
- **Sempre** limpe `erro` no início de cada `handleSubmit` (`setErro('')`)
- Use `required` nos inputs para validação nativa do browser sempre que possível
- Extraia a mensagem de erro do `ApiError` — nunca mostre a mensagem técnica crua ao usuário
- Limpe os campos após sucesso quando o formulário é de criação; mantenha-os para formulários de edição

### Formulário de edição

Para editar um item existente, inicialize o estado com os dados atuais:

```tsx
const { id } = Route.useParams()
const { data: cliente } = useCliente(id)

const [nome, setNome] = useState(cliente?.nome ?? '')
```

Use `useEffect` para sincronizar quando os dados chegarem do servidor:

```tsx
useEffect(() => {
  if (cliente) setNome(cliente.nome)
}, [cliente])
```

## Navegação interna com search params

Use **search params (query params)** para qualquer estado de UI que o usuário deva conseguir copiar o link, voltar com o botão de voltar, ou que deve sobreviver a um F5. Use `useState` apenas para estado temporário que não precisa disso.

| Situação | Usar |
|---|---|
| Aba ativa, filtros, paginação, modal aberto por link | Search params |
| Campo de formulário em digitação, dropdown aberto, tooltip | `useState` |

### Configurar search params na rota

Defina os params e seus valores padrão em `validateSearch` no arquivo de rota:

```tsx
// src/routes/pedidos.tsx
import { createFileRoute } from '@tanstack/react-router'
import { Pedidos } from '#/pages/pedidos'

export const Route = createFileRoute('/pedidos')({
  validateSearch: (search: Record<string, unknown>) => ({
    aba:    (search.aba    as string) ?? 'todos',   // aba ativa
    busca:  (search.busca  as string) ?? '',         // texto de filtro
    pagina: Number(search.pagina)     || 1,          // paginação
  }),
  component: Pedidos,
})
```

### Ler os params no componente

```tsx
// src/pages/pedidos.tsx
import { Route } from '#/routes/pedidos'

export function Pedidos() {
  const { aba, busca, pagina } = Route.useSearch()
  // aba, busca e pagina já são tipados e têm os valores padrão
}
```

### Atualizar os params

```tsx
import { useNavigate } from '@tanstack/react-router'
import { Route } from '#/routes/pedidos'

export function Pedidos() {
  const { aba, pagina } = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })

  // altera um param e preserva os outros
  const mudarAba = (novaAba: string) =>
    navigate({ search: (prev) => ({ ...prev, aba: novaAba, pagina: 1 }) })

  // reseta todos os params
  const limparFiltros = () =>
    navigate({ search: { aba: 'todos', busca: '', pagina: 1 } })
}
```

### Link com search param

```tsx
import { Link } from '@tanstack/react-router'

// altera um param, preserva os outros
<Link to="/pedidos" search={(prev) => ({ ...prev, aba: 'historico' })}>
  Histórico
</Link>

// link direto com params fixos
<Link to="/pedidos" search={{ aba: 'todos', pagina: 2 }}>Página 2</Link>
```

### Padrões comuns

**Abas:**
```tsx
const abas = ['todos', 'ativos', 'historico'] as const
{abas.map(a => (
  <button
    key={a}
    onClick={() => navigate({ search: (prev) => ({ ...prev, aba: a }) })}
    className={aba === a ? 'font-bold border-b-2' : 'text-muted-foreground'}
  >
    {a}
  </button>
))}
```

**Filtro de busca:**
```tsx
<Input
  value={busca}
  onChange={(e) => navigate({ search: (prev) => ({ ...prev, busca: e.target.value, pagina: 1 }) })}
  placeholder="Buscar..."
/>
```

**Modal aberto por link:**
```tsx
// validateSearch: { modal: (search.modal as string) ?? '' }
const { modal } = Route.useSearch()

<Link search={(prev) => ({ ...prev, modal: 'novo' })}>Novo pedido</Link>
<Dialog open={modal === 'novo'} onOpenChange={() =>
  navigate({ search: (prev) => ({ ...prev, modal: '' }) })
}>
```

## Rotas e navegação

Para criar uma nova página e conectá-la ao roteador, use `/add-route`. A skill pergunta o caminho da URL, se tem parâmetros dinâmicos, e cria os arquivos necessários.

Para navegar entre páginas use `<Link>` ou `useNavigate` do TanStack Router — nunca `<a href>`:

```tsx
import { Link, useNavigate } from '@tanstack/react-router'

// link declarativo
<Link to="/usuarios">Ver usuários</Link>
<Link to="/usuarios/$id" params={{ id: usuario.id }}>Detalhes</Link>

// navegação programática
const navigate = useNavigate()
navigate({ to: '/usuarios' })
navigate({ to: '/usuarios/$id', params: { id: '123' } })
```

## Responsividade

Todas as páginas devem funcionar bem em telas pequenas (mobile) e grandes (desktop). Não existe separação de arquivos por plataforma — um único componente cobre os dois tamanhos.

### Regra principal

**Prefira classes Tailwind responsivas** para diferenças de layout. Use `useIsMobile()` apenas quando a diferença exigir lógica em JS (ex: gestos, comportamento diferente de scroll, dados diferentes).

### Padrões Tailwind para layout responsivo

```tsx
// direção de layout
<div className="flex flex-col md:flex-row">

// visibilidade por tamanho
<nav className="hidden md:flex">          {/* só desktop */}
<BottomBar className="flex md:hidden">    {/* só mobile */}

// tamanhos de texto
<h1 className="text-2xl md:text-4xl">

// espaçamentos
<div className="p-4 md:p-8 gap-4 md:gap-8">

// colunas de grid
<div className="grid grid-cols-1 md:grid-cols-3">
```

### Quando usar useIsMobile()

```tsx
import { useIsMobile } from '#/shared/hooks/use-mobile'

// ✅ correto — comportamento de JS diferente por tamanho
function ImageCarousel() {
  const isMobile = useIsMobile()
  return isMobile ? <SwipeCarousel /> : <ArrowCarousel />
}

// ❌ evitar — diferença só visual deve ser Tailwind
function Header() {
  const isMobile = useIsMobile()
  return isMobile ? <MobileHeader /> : <DesktopHeader />
}
```

## Traduções (i18n)

Este projeto usa Paraglide JS. Todo texto visível ao usuário deve ser servido via `m.key()`, nunca como string hardcoded no JSX.

### Fluxo recomendado

O usuário constrói a página em português normalmente com textos hardcoded. Quando terminar, roda `/translate-page` para extrair todos os textos, traduzir para os outros idiomas e substituir automaticamente no código.

### Uso nos componentes

```tsx
import { m } from '#/paraglide/messages.js'

// texto simples
<h1>{m.welcome_title()}</h1>

// atributo visível
<Input placeholder={m.email_placeholder()} />

// com variável
// messages/pt.json: { "greeting": "Olá, {name}" }
<p>{m.greeting({ name: user.name })}</p>
```

### Adicionar uma key manualmente

Editar os três arquivos ao mesmo tempo: `messages/pt.json`, `messages/en.json`, `messages/es.json`. A key deve ser `snake_case` em inglês e descrever o significado, não o conteúdo.

### Onde os arquivos vivem

- Fontes editáveis: `messages/{locale}.json`
- Gerado automaticamente (não editar): `src/paraglide/`
- Locales disponíveis: ver `project.inlang/settings.json`

### Trocar idioma

O locale vem de `document.documentElement.lang`. Para testar: `document.documentElement.lang = 'en'` no console do browser.

## API e dados

Todo acesso à API passa por `src/api/`. Nunca use `fetch` diretamente nas páginas.

### Buscar dados

Use os hooks gerados em `src/api/routes/`. Se a rota ainda não existir, rode `/api-routes` primeiro.

```tsx
import { useUsers } from '#/api/routes/users'

function UserList() {
  const { data: users, isPending, isError } = useUsers()

  if (isPending) return <p>Carregando...</p>
  if (isError) return <p>Erro ao carregar.</p>

  return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>
}
```

### Enviar dados (formulários / ações)

```tsx
import { useCreateUser } from '#/api/routes/users'
import type { CreateUserInput } from '#/api/routes/users'

function CreateUserForm() {
  const createUser = useCreateUser()

  function handleSubmit(data: CreateUserInput) {
    createUser.mutate(data, {
      onSuccess: () => { /* feedback positivo ao usuário */ },
      onError: (error) => { /* mostrar mensagem de erro */ },
    })
  }

  return (
    <form onSubmit={...}>
      <Button type="submit" disabled={createUser.isPending}>
        {createUser.isPending ? 'Salvando...' : 'Salvar'}
      </Button>
    </form>
  )
}
```

### Tratar erros da API

```tsx
import { ApiError } from '#/api'

onError: (error) => {
  const message =
    error instanceof ApiError
      ? (error.body as { message?: string })?.message ?? 'Erro na requisição'
      : 'Erro inesperado'
  // exibir message para o usuário
}
```

### Regras obrigatórias

- **Nunca** use `fetch` ou `axios` diretamente nas páginas — sempre passe pelos hooks de `src/api/routes/`
- **Nunca** crie `new QueryClient()` — existe um singleton em `src/api/query.ts`
- Se a rota de API necessária não existir em `src/api/routes/`, rode `/api-routes` antes de escrever o componente
- O token JWT é injetado automaticamente pelo `client.ts` — nunca passe headers de autenticação manualmente
- Após mutations bem-sucedidas, o cache das queries relacionadas já é invalidado automaticamente pelos hooks gerados

