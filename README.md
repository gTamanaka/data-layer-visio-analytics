# Template Web Component

Template para criar micro-frontends em React, empacotados como web components e embarcados em uma shell Visio.

---

## Primeiros passos

### 1. Instalar dependências

```bash
pnpm install
```

### 2. Renomear o projeto

O template vem com o nome `template-wc`. Renomeie para o nome do seu projeto:

```
/rename-project
```

A skill vai perguntar o nome e atualizar todos os arquivos automaticamente.

### 4. Iniciar o servidor de desenvolvimento

```bash
pnpm dev
```

Acesse [http://localhost:3000](http://localhost:3000).

---

## Construindo o projeto

### Criar uma página

Use a skill para criar a rota e o arquivo da página:

```
/add-route
```

A skill vai perguntar o nome da página, a URL e se ela tem parâmetros dinâmicos (como um ID).

### Construir o visual da página

Peça ao Claude para construir o layout diretamente, ou gere a partir de um protótipo no Pencil:

Adicione o arquivo de protótipo do pencil da pasta design

Exemplos de prompt para geração de código: 
"Gere uma página utilizando frame "seu-frame-no-pencil" do protótipo"
"Analise os frames "frame-1" e "frame-2" e gere uma página com base neles"

Adicione sempre a palavra gerar nos propts para a skill de geração de código ser aplicada.

### Conectar à API

Gere os hooks de API a partir do arquivo de especificação (Swagger, OpenAPI ou Markdown):

```
/api-routes
```

A skill vai encontrar o arquivo de spec ou pedir o caminho, e gerar as funções e hooks tipados em `src/api/routes/`.

Depois disso, peça para o Claude integrar sua página com o backend.

### Traduzir as páginas

Quando a página estiver pronta em português, rode:

```
/translate-page
```

A skill extrai todos os textos, traduz para inglês e espanhol, e substitui no código automaticamente.

---

## Guia rápido de skills

| Quando | Skill |
|---|---|
| Começar um projeto novo | `/rename-project` |
| Criar uma nova página | `/add-route` |
| Gerar código de um protótipo Pencil | `/generate-code` |
| Adaptar código gerado ao projeto | `/adjust-prototype-code` |
| Conectar páginas à API do backend | `/api-routes` |
| Traduzir uma página para outros idiomas | `/translate-page` |
| Corrigir problemas do web component | `/webcomponent-setup` |

---

## Build

Para gerar o arquivo do web component:

```bash
pnpm build
```

O arquivo `dist/template-wc.js` (ou com o nome do seu projeto) é o que será embarcado na shell.
