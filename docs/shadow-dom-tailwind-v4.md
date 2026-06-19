# Tailwind v4 dentro de Shadow DOM

Este documento explica por que utilities visuais do Tailwind v4 (`border`,
`shadow-*`, `ring-*`, `translate-*`, etc.) falhavam silenciosamente neste
web component e como o fix foi aplicado. Use como referência se algum
utility visual voltar a não renderizar.

## Sintoma

- Elementos com `class="border"` ocupavam o espaço de 1px mas não desenhavam
  linha visível.
- `shadow-sm`, `shadow-md`, etc. não geravam sombra alguma.
- `ring-*` quase sempre funcionava (porque o `Card` foi reescrito para usar
  `ring-1 ring-foreground/10` como workaround), mas alguns variantes não.
- Componentes shadcn canônicos (`border bg-card shadow-sm` no `Card`) ficavam
  visualmente lisos, sem profundidade.

## Causa-raiz

Tailwind v4 utiliza regras [`@property`](https://developer.mozilla.org/docs/Web/CSS/@property)
para inicializar todas as variáveis internas `--tw-*` (com `inherits: false`
e um `initial-value`). Os utilities visuais dependem dessas vars:

```css
.border       { border-style: var(--tw-border-style); border-width: 1px; }
.shadow-sm    { --tw-shadow: 0 1px 3px ...; box-shadow: var(--tw-inset-shadow),
                var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow),
                var(--tw-ring-shadow), var(--tw-shadow); }
.translate-x-4 { --tw-translate-x: calc(var(--spacing) * 4); translate: var(--tw-translate-x) ...; }
```

O `@property` define o valor padrão (`solid`, `0 0 #0000`, etc.). Quando essa
regra é registrada, qualquer elemento que não tenha valor explícito recebe
esse default automaticamente.

**O problema**: declarações `@property` que vivem em um `<style>` **dentro
de um Shadow Root não registram a propriedade**. Resultado: as `--tw-*`
ficam `guaranteed-invalid`, e toda declaração que as referencia falha
silenciosamente — `border-style` cai para `none`, `box-shadow` vira inválido,
`translate` é ignorado. As classes aparecem no CSS, mas não pintam nada.

Isso é discutido em
[tailwindlabs/tailwindcss#15005](https://github.com/tailwindlabs/tailwindcss/issues/15005)
e variantes, e está documentado também no nosso projeto irmão
`visio-analytics-frontend` (em `src/wc/wc-styles.css`).

## Fix aplicado

A solução é replicar manualmente cada `initial-value` no seletor universal,
dentro de `@layer base`. Como `*, ::before, ::after { --tw-...: ... }`
fica registrado normalmente em qualquer escopo (inclusive shadow DOM),
todas as vars passam a ter valor válido e os utilities voltam a funcionar.

### 1. `src/styles/globals.css`

Dentro de `@layer base`, antes do `* { @apply border-border ... }`, foi
adicionado:

```css
@layer base {
  *,
  ::before,
  ::after {
    --tw-border-style: solid;
    --tw-outline-style: solid;
    --tw-shadow: 0 0 #0000;
    --tw-shadow-alpha: 100%;
    --tw-inset-shadow: 0 0 #0000;
    --tw-inset-shadow-alpha: 100%;
    --tw-ring-shadow: 0 0 #0000;
    --tw-ring-offset-shadow: 0 0 #0000;
    --tw-ring-offset-width: 0px;
    --tw-ring-offset-color: #fff;
    --tw-inset-ring-shadow: 0 0 #0000;
    --tw-drop-shadow-alpha: 100%;
    --tw-translate-x: 0;
    --tw-translate-y: 0;
    --tw-translate-z: 0;
    --tw-space-y-reverse: 0;
    --tw-content: "";
    --tw-enter-opacity: 1;
    --tw-enter-scale: 1;
    --tw-enter-rotate: 0;
    --tw-enter-translate-x: 0;
    --tw-enter-translate-y: 0;
    --tw-enter-blur: 0;
    --tw-exit-opacity: 1;
    --tw-exit-scale: 1;
    --tw-exit-rotate: 0;
    --tw-exit-translate-x: 0;
    --tw-exit-translate-y: 0;
    --tw-exit-blur: 0;
  }

  * { @apply border-border outline-ring/50; }
  :host { @apply bg-background text-foreground; display: block; }
}
```

### 2. `:root` → `:host` no mesmo arquivo

Como o shadow root não tem `:root` (o `Document` é externo), os tokens
de tema foram movidos de `:root { ... }` para `:host { ... }`, e o tema
escuro de `.dark { ... }` para `:host(.dark), :host([data-theme="dark"]) { ... }`.

Isso elimina a necessidade de qualquer transformação em runtime.

### 3. `src/main.tsx`

A injeção do CSS deixou de usar `replaceAll(':root', ':host')`:

```ts
// Antes
styleEl.textContent = styles.replaceAll(':root', ':host')
shadow.appendChild(styleEl)

// Depois
styleEl.textContent = styles
shadow.prepend(styleEl)
```

`prepend` em vez de `appendChild` segue a convenção da referência — qualquer
`<style>` adicionado depois (por libs como Radix Portal) pode sobrescrever.

### 4. `src/components/ui/card.tsx`

O workaround foi removido. O `Card` voltou ao padrão shadcn canônico
(`border bg-card shadow-sm`). Se você notar outro componente shadcn com
`ring-1 ring-foreground/10` no lugar do `border shadow-sm` original, pode
revertê-lo da mesma forma.

## Como validar

1. `pnpm build` — confirma que o bundle compila.
2. `pnpm dev`, abrir `http://localhost:3000`, abrir DevTools.
3. Expandir `<wc-tool-checklist>` → `#shadow-root (open)`.
4. Inspecionar qualquer elemento com `.border` e ler a aba **Computed**:
   - `border-width: 1px` ✓
   - `border-style: solid` ✓ (antes desse fix, era `none`)
   - `border-color: oklch(0.922 0 0)` ou rgb equivalente ✓
5. Inspecionar um `.shadow-sm`: `box-shadow` deve resolver para
   `0 1px 3px 0 rgba(0 0 0 / .1), 0 1px 2px -1px rgba(0 0 0 / .1)`.
6. Visual: o `Card` deve ter borda cinza-claro fina e sombra sutil.

## Manutenção futura

- **Atualização do Tailwind v4**: se o Tailwind introduzir novas variáveis
  `--tw-*` em versões futuras, o bloco de fallback em `globals.css` precisa
  ser atualizado. Para descobrir o conjunto atual de `@property`, rodar:

  ```bash
  pnpm build
  grep -oE "@property --tw-[a-z-]+\{[^}]+initial-value:[^}]+\}" \
    dist/wc-tool-checklist.js
  ```

  E adicionar qualquer entrada que faltar.

- **Não voltar a usar `:root`** no `globals.css`. Use sempre `:host` para
  registrar tokens neste projeto. Se precisar suportar dark mode externo
  (classe `dark` no `<html>`), espelhe para o host: ver a abordagem em
  `visio-analytics-frontend/src/wc/VisioAnalyticsApp.tsx:112-134`.

- **Nunca presumir que um utility "deveria funcionar" por análise estática**:
  se houver dúvida, sempre inspecionar Computed no shadow root antes de
  recomendar um fix. A memória `feedback-verify-css-in-shadow-dom`
  registra essa lição.

## Referências

- Solução verbatim em
  `/home/tamanaka/Visio-core/visio-analytics-frontend/src/wc/wc-styles.css`
  (linhas 127-179) — esse projeto resolveu o mesmo problema primeiro.
- `@property` registration scope — [CSS Houdini WG](https://drafts.css-houdini.org/css-properties-values-api/#registering-custom-properties).
- Tailwind v4 internals — [Theme variables](https://tailwindcss.com/docs/theme).
