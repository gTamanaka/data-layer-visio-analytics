# Mixpanel Event Catalog — Visio OS

> **Audience:** Developers, AI agents (skill 1 — `setup-update-event-tracking` and skill 2 — `implement-event-tracking`), Tool Builders.
> **Purpose:** Single canonical list of all events available in the Visio OS Mixpanel contract. Use this to discover which events exist, when each fires, and what domain properties to send.
>
> **For detailed per-event documentation** with full JSON payload examples, see [`../../2-implement-event-tracking/examples/mixpanel-event-examples.md`](../../2-implement-event-tracking/examples/mixpanel-event-examples.md).
>
> **Rule:** If the user action fits one of these events, **use it**. Never create a new event name. Need a new event? Route through the governance flow in `event-governance.md`.

**Legend:**
- `live` = event has real Mixpanel data (already fired by at least one Tool in production);
- `planned` = event is defined in the contract but not yet fired by any Tool.

---

| Event | Replaces | Trigger | Primary Use | Source | Status | Required props | Optional props | Observação |
|---|---|---|---|---|---|---|---|---|
| `page_view` | — | User navigated to a new page/screen within the Tool | Page navigation | client | live | — | `page_path`, `page_title`, `referrer` | — |
| `scroll_depth` | — | User reached a scroll depth milestone (25%, 50%, 75%, 100%) | Content engagement | client | live | `scroll_percentage` (25/50/75/100) | `content_type` | **Restricted use** — fires up to 4x per page (Mixpanel billing cost). Requires explicit approval before being added to a new Tool |
| `button_click` | — | User clicked an action button | Action button clicks | client | live | `button`, `action` | `type` (icon_button/primary/secondary), `label` | Not for navigation — use `page_view` or `link_click` for that |
| `card_click` | — | User clicked an actionable card (event card, store card, task card) | Card clicks | client | live | `card_type` | `card_id`, `card_label` | — |
| `link_click` | — | User clicked a link redirecting to another Visio platform page | Links/redirects | client | live | — | `utm_source`, `utm_medium`, `utm_campaign`, `utm_term` (auto-captured by Mixpanel when present in URL) | **Shell responsibility: do not implement inside a Tool.** URL is auto-captured as `$current_url`. Channel/source is captured via UTM parameters (set in the link itself, e.g., WhatsApp messages, emails) — auto-captured by Mixpanel, no manual setting needed. **No custom domain props are emitted today** — see reminder about whether to implement `link_url` / `link_text` / `link_source` going forward |
| `filter_apply` | `filter_chip_click` | User applied or removed a filter (chips, dropdowns, date pickers, toggles) | Filter application | client | planned | `filter_name` | `filter_value`, `filter_type`, `is_selected` | — |
| `search_dispatch` | `filter_search_dispatch` | User executed a text search | Text searches | client | planned | `search_query` | `search_results_count`, `search_category` | — |
| `item_review` | `sandwich_review`, `event_review` | User reviewed/classified an item requiring human evaluation (checkout event, pista sandwich, task) | Item review/classification | client | planned | `item_id`, `item_timestamp` (ISO 8601), `review_category` (approved/rejected/standard/non-standard) | `classification_score`, `review_reason`, `preset_severity_level`, `user_review_severity_level`, `video_percentage` | — |
| `property_add` | `sandwich_property_add`, `checkout_event_property_add` | User added or edited metadata on an item (comment, employee, tag, etc.) | Metadata addition | client | planned | `property_type`, `item_id` | `property_value`, `property_source` | — |
| `media_watch` | `event_watch` | User watched media content to completion or a significant milestone | Media consumption | client | planned | `media_id`, `watch_percentage` (25/50/75/100) | `media_type`, `media_duration_seconds`, `media_title` | — |
| `player_control` | `player_control_action_dispatch`, `pista_player_control_action_dispatch` | User used media player controls (play, pause, seek, speed, fullscreen, etc.) | Player controls | client | planned | `control_action` (play/pause/seek/speed/volume/fullscreen) | `media_id`, `playback_position_seconds` | ⚠️ **Props divergem dos eventos legacy em produção.** Legacy usa `control_type` + `control_source` com valores diferentes. Ver "Decisões pendentes" abaixo |
| `settings_update` | — | User changed a product/Tool setting | Settings changes | client | live | `setting_name`, `setting_value` | `previous_value` | ⚠️ Marcado `live` no catálogo mas **nunca disparado em produção** (volume 0 no Mixpanel Lexicon) |
| `notification_send` | — | System sent a notification (WhatsApp, push, email, in-app) | Notification sending | server | live | `notification_type`, `recipient_id` | `notification_channel`, `notification_content` | **Shell/Backend responsibility: do not implement inside a Tool.** Boundary not yet active para Tools externas — implement in Tool and flag for review até confirmar. ⚠️ Marcado `live` no catálogo mas **nunca disparado em produção** (volume 0 no Mixpanel Lexicon) |
| `notification_click` | `push_click` | User clicked/interacted with a received notification | Notification click | client | planned | `notification_id`, `notification_type` | `action_taken` | **Shell responsibility: do not implement inside a Tool.** Boundary not yet active para Tools externas — implement in Tool and flag for review até confirmar |
| `form_submit` | — | User submitted a form or completed a structured data entry | Form submission | client | planned | `form_name`, `form_result` (success/error/partial) | `form_fields_count`, `form_duration_seconds`, `error_message` | — |
| `item_create` | — | A new record was created in the Tool (task, journal entry, stock count, etc.) | Record creation | client / server | planned | `item_type`, `item_id` | — | — |
| `task_complete` | — | A task was marked as done (core Workflow Gravity event) | Task completion | client / server | planned | `task_id`, `task_type` | `task_duration_seconds` | **Under review (2026-04-07):** decisão arquitetural pendente sobre onde a lógica de task completion mora (Mixpanel event, event property, ou BigQuery derivation). **Não implementar** até resolver |
| `export_generate` | — | A report or data export was generated | Report/export generation | client / server | planned | `export_format`, `export_type` | `export_rows_count`, `export_filters_applied` | — |
| `identify` | `mp_identify` | User logged in or was identified on the platform | User identification | client | planned | — | — | **Shell responsibility: do not implement inside a Tool.** Usa `mixpanel.identify()`, não `mixpanel.track()` |

---

## Propriedades transversais legacy

Os seguintes props aparecem em quase **todos os eventos legacy** que estão em produção hoje no Mixpanel. Eles são considerados opcionais e podem coexistir com os equivalentes do novo contrato (`tool_name`, `tool_section`):

| Prop legacy | Equivalente no novo contrato | Comportamento desejado |
|---|---|---|
| `product_name` | `tool_name` | Manter ambos preenchidos (duplicação intencional até decidir consolidar) |
| `product_subpage` | `tool_section` | Manter ambos preenchidos (duplicação intencional até decidir consolidar) |
| `camera` | — (sem equivalente) | Manter como opcional sempre que o contexto envolver câmera (Pista, Checkout, etc.) |
| `date` | — (sem equivalente) | Manter como opcional sempre que o evento se referir a um item com timestamp de domínio (ex: dia da imagem do sandwich) |

Razão da decisão (2026-05-20): ainda não sabemos como será o consolidação. Preferimos duplicar `product_name` ↔ `tool_name` e `product_subpage` ↔ `tool_section` do que perder uma das nomenclaturas no histórico.

---

## Eventos auto-emitidos pelo Mixpanel (fora do escopo do contrato)

Os seguintes eventos aparecem no Mixpanel Lexicon mas **não fazem parte do nosso contrato** — são auto-emitidos pelo SDK do Mixpanel. Não precisam ser implementados nem documentados aqui:

- `$identify` (não confundir com o `identify` da nossa Shell);
- `$mp_web_page_view`;
- `$opt_in`;
- `$session_start`;
- `$session_end`.

---

## Decisões pendentes sobre propriedades

| Evento | Conflito | Status |
|---|---|---|
| `player_control` | Novo catálogo usa `control_action` (valores: play/pause/seek/speed/volume/fullscreen). Eventos legacy em produção (`player_control_action_dispatch` + `pista_player_control_action_dispatch`, 114k+ disparos) usam `control_type` + `control_source` (valores: play/pause/seek/speed_change/fullscreen/mute). Manter `control_action` complica a migração (renome de prop + mudança de valores); mudar para `control_type` + `control_source` exige bump do `index.ts` para 2.0.0 | **Decisão sua + Andrey** |

---

## Decisões resolvidas

| Evento | Resolução | Data |
|---|---|---|
| `media_watch` | `click_watch_video` confirmado obsoleto no Mixpanel Lexicon (`hidden=True, dropped=True`). `media_watch` substitui apenas `event_watch` | 2026-05-20 |
| `settings_update` | Sem conflito real — Lexicon mostra volume 0 (nunca disparou). Props simples (`setting_name`, `setting_value`) confirmadas como spec | 2026-05-20 |
| `link_click` | Catálogo passa a refletir produção: sem props custom de domínio. URL via `$current_url` auto-capturado, source via UTM params. Pendente: decidir se vale implementar `link_url`/`link_text`/`link_source` no Shell — ver reminder | 2026-05-20 |
