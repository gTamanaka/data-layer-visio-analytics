# Mixpanel Event Examples — Visio OS

> **Audience:** Developers, AI agents (skill 2 — `implement-event-tracking`), Tool Builders.
> **Purpose:** Detailed per-event documentation with **full JSON payload examples** for every Mixpanel event in the contract. Use this when you need rich context beyond the lean catalog (triggers, source, exact property semantics, payload examples).
>
> **For the lean catalog table** (one row per event, just enough to know what events exist and basic props), see [`../../3-mixpanel-tracking-general/references/mixpanel-event-catalog.md`](../../3-mixpanel-tracking-general/references/mixpanel-event-catalog.md).
>
> **Convention:** Event names and property names in `snake_case` English. Descriptions bilingual.

---

## How to read this document

Each event is documented with:
- **Trigger:** when the event must fire
- **Source:** `client` (frontend), `server` (backend), or `both`
- **Status:** `live` — has real Mixpanel data | `planned` — defined in contract, not yet fired by any Tool
- **Required Properties:** mandatory properties on top of global platform properties
- **Common Domain Properties:** frequent tool-specific properties (each Tool may add its own)
- **Example Payload:** complete example (only available for `live` events)

> **Rule:** If the user action fits one of these events, **use it**. Never create a new event name.

> **Note on `planned` events:** Example payloads for `planned` events will be added after the first real implementation. Use the property table and the implementation guide as reference until then.

---

## Billing note

`scroll_depth` has **restricted use** due to Mixpanel billing cost (fired up to 4x per page). It is allowed in new Tools only when there is a clear analytical justification — e.g., understanding engagement on long-form content or onboarding pages. Casual or exploratory use is not sufficient. Implementation requires explicit approval before being added.

---

## Legacy vs New — Migration note

The events in this catalog use **new standardized names** for use in new Tools.
The legacy Angular platform (`plataforma-do-cliente`) uses different event names
that already exist in Mixpanel. **Do NOT rename events in existing projects** —
only use the new names in new Tools.

| Legacy name (Angular / Mixpanel) | New name (this catalog) |
|---|---|
| `sandwich_review` | `item_review` |
| `event_review` | `item_review` |
| `event_watch` | `media_watch` |
| `filter_chip_click` | `filter_apply` |
| `filter_search_dispatch` | `search_dispatch` |
| `player_control_action_dispatch` | `player_control` |
| `pista_player_control_action_dispatch` | `player_control` |
| `sandwich_property_add` | `property_add` |
| `checkout_event_property_add` | `property_add` |
| `button_click` | `button_click` (unchanged) |
| `card_click` | `card_click` (unchanged) |
| `settings_update` | `settings_update` (unchanged) |

---

## Shell vs Tool

The following events are **Shell responsibility** — do NOT implement inside a Tool:
`identify`, `link_click`, `notification_send`, `notification_click`

> **Status (2026-03-25):** identify is confirmed Shell. link_click, notification_send,
> and notification_click — boundary not yet active for external Tools. Andrey is testing.
> Until confirmed, builders should implement these events in the Tool.

---

## Navigation Events

### `page_view`
**Trigger:** User navigated to a new page/screen within the Tool.
**Source:** `client`
**Status:** `live`

| Property | Type | Description |
|---|---|---|
| `tool_section` | string | Page/section name (e.g., `"review"`, `"dashboard"`, `"settings"`) |
| `page_path` | string | URL path (e.g., `"/pista/review"`) |
| `page_title` | string | Browser/screen title |

**Common Domain Properties:** `camera` (string), `date` (ISO 8601 string)

**Example Payload:**
```json
{
  "event": "page_view",
  "properties": {
    "tool_name": "checkout",
    "tool_section": "review",
    "page_path": "/checkout/review?estabelecimento=subway-teresina-saci",
    "page_title": "Revisão | Visio Checkout | Visio",
    "shop_context": "shop",
    "shop": "subway-teresina-saci",
    "brand_name": ["subway"],
    "app_version": "7.18.0",
    "event_source": "client"
  }
}
```

---

### `scroll_depth` ⚠️ Restricted use — requires justification and approval
**Trigger:** User reached a scroll depth milestone (25%, 50%, 75%, 100%).
**Source:** `client`
**Status:** `live`

| Property | Type | Description |
|---|---|---|
| `tool_section` | string | Page/section being scrolled |
| `scroll_depth` | number | Percentage reached (25, 50, 75, 100) |

---

## Interaction Events

### `button_click`
**Trigger:** User clicked an action button (not navigation — use `page_view` or `link_click` for navigation).
**Source:** `client`
**Status:** `live`

| Property | Type | Description |
|---|---|---|
| `tool_section` | string | Page/section where button lives |
| `button` | string | Button identifier in `snake_case` (e.g., `"home_analytics_quick_access"`) |
| `action` | string | What the button does (e.g., `"navigate to /visio-analytics"`, `"submit_review"`) |

**Common Domain Properties:** `type` (string: `"icon_button"`, `"primary"`, `"secondary"`), `label` (string)

**Example Payload:**
```json
{
  "event": "button_click",
  "properties": {
    "tool_name": "home",
    "tool_section": "home",
    "button": "home_analytics_quick_access",
    "action": "navigate to /visio-analytics",
    "type": "icon_button",
    "shop_context": "brand",
    "shop": null,
    "brand_name": ["subway"],
    "app_version": "7.18.0",
    "event_source": "client"
  }
}
```

---

### `card_click`
**Trigger:** User clicked an actionable card (event card, store card, task card).
**Source:** `client`
**Status:** `live`

| Property | Type | Description |
|---|---|---|
| `tool_section` | string | Page/section where card lives |
| `card_type` | string | Type of card (e.g., `"event"`, `"task"`, `"shop"`, `"alert"`) |

**Common Domain Properties:** `card_id` (string), `camera` (string), `date` (ISO 8601 string)

**Example Payload:**
```json
{
  "event": "card_click",
  "properties": {
    "tool_name": "pista",
    "tool_section": "review",
    "card_type": "event",
    "shop_context": "shop",
    "shop": "subway-teresina-saci",
    "brand_name": ["subway"],
    "camera": "pista-balcao-sub0355",
    "date": "2026-02-09",
    "app_version": "7.18.0",
    "event_source": "client"
  }
}
```

---

### `link_click` — Shell responsibility ⚠️ Under review
**Trigger:** User clicked a link redirecting to another Visio platform page.
**Source:** `client`
**Status:** `live`

> ⚠️ **Under review (2026-04-07):** Shell boundary not yet active for external Tools — Andrey is testing. Until confirmed, implement in the Tool and flag for review.

| Property | Type | Description |
|---|---|---|
| `tool_section` | string | Destination section |
| `link_url` | string | Destination URL |
| `link_source` | string | Origin: `"whatsapp"`, `"email"`, `"in_app"` |

---

## Filter and Search Events

### `filter_apply`
**Trigger:** User applied or removed a filter (chips, dropdowns, date pickers, toggles).
**Replaces:** legacy `filter_chip_click`
**Source:** `client`
**Status:** `planned`

| Property | Type | Description |
|---|---|---|
| `tool_section` | string | Page/section being filtered |
| `filter_name` | string | Filter name (e.g., `"status_do_cupom"`, `"canal_de_venda"`) |
| `filter_value` | object | Current filter state as key-value pairs |

**Common Domain Properties:** `filter_type` (string: `"chip"`, `"dropdown"`, `"date_range"`, `"toggle"`), `camera` (string)

**Example Payload:**
```json
{
  "event": "filter_apply",
  "properties": {
    "tool_name": "player",
    "tool_section": "player",
    "filter_name": "canal_de_venda",
    "filter_value": {"balcão": true, "delivery": false, "totem": false},
    "filter_type": "chip",
    "shop_context": "shop",
    "shop": "subway-santarem-prainha",
    "brand_name": ["subway"],
    "camera": "checkout-sub0413",
    "app_version": "7.18.0",
    "event_source": "client"
  }
}
```

---

### `search_dispatch`
**Trigger:** User executed a text search.
**Replaces:** legacy `filter_search_dispatch`
**Source:** `client`
**Status:** `planned`

| Property | Type | Description |
|---|---|---|
| `tool_section` | string | Page/section where search was executed |
| `search_query` | string | The search term entered |

**Common Domain Properties:** `search_results_count` (number), `search_category` (string)

**Example Payload:**
```json
{
  "event": "search_dispatch",
  "properties": {
    "tool_name": "checkout",
    "tool_section": "events_list",
    "search_query": "cancelado",
    "search_results_count": 12,
    "shop_context": "shop",
    "shop": "subway-teresina-saci",
    "brand_name": ["subway"],
    "app_version": "7.18.0",
    "event_source": "client"
  }
}
```

---

## Review and Classification Events

### `item_review`
**Trigger:** User reviewed/classified an item (checkout event, pista sandwich, task, or any item requiring human evaluation).
**Replaces:** legacy `sandwich_review`, `event_review`
**Source:** `client`
**Status:** `planned`

| Property | Type | Description |
|---|---|---|
| `tool_section` | string | Section (usually `"review"`) |
| `review_category` | string | Classification result: `"approved"`, `"rejected"`, `"standard"`, `"non-standard"` |
| `item_id` | string | Unique identifier of the reviewed item |

**Common Domain Properties:** `review_reason` (string), `preset_severity_level` (string), `user_review_severity_level` (string), `item_timestamp` (ISO 8601), `classification_score` (number 0-100), `video_percentage` (number), `camera` (string)

**Example Payload (Pista):**
```json
{
  "event": "item_review",
  "properties": {
    "tool_name": "pista",
    "tool_section": "review",
    "review_category": "rejected",
    "item_id": "1756478450_57",
    "review_reason": "Excesso de salada",
    "classification_score": 60,
    "item_timestamp": "2025-08-29T13:08:48Z",
    "camera": "pista-sub0418",
    "shop_context": "shop",
    "shop": "subway-joao-pessoa-carrefour-aeroclube",
    "brand_name": ["subway"],
    "app_version": "7.18.0",
    "event_source": "client"
  }
}
```

---

## Property Editing Events

### `property_add`
**Trigger:** User added or edited metadata on an item (comment, employee association, tag, etc.).
**Replaces:** legacy `sandwich_property_add`, `checkout_event_property_add`
**Source:** `client`
**Status:** `planned`

| Property | Type | Description |
|---|---|---|
| `tool_section` | string | Section where property was added |
| `type` | string | Type of property: `"comment"`, `"employee"`, `"tag"`, `"category"` |
| `item_id` | string | Identifier of the item being annotated (was `sandwich_frame_id` / `event_id`) |
| `item_timestamp` | string | ISO 8601 timestamp of the item (was `sandwich_timestamp` / `event_timestamp`) |
| `item_category` | string | Category of the item (was `sandwich_category` / `event_category`) |

**Common Domain Properties:** `camera` (string)

---

## Media Events

### `media_watch`
**Trigger:** User watched media content (video, audio) to completion or a significant milestone.
**Replaces:** legacy `event_watch`
**Source:** `client`
**Status:** `planned`

| Property | Type | Description |
|---|---|---|
| `tool_section` | string | Section where media was watched |
| `item_id` | string | Unique identifier of the media item (was `event_id`) |
| `item_timestamp` | string | ISO 8601 timestamp of the item (was `event_timestamp`) |
| `item_category` | string | Category of the item (was `event_category`) |

**Common Domain Properties:** `video_percentage` (number), `camera` (string)

---

### `player_control`
**Trigger:** User used media player controls (play, pause, seek, speed, fullscreen, etc.).
**Replaces:** legacy `player_control_action_dispatch`, `pista_player_control_action_dispatch`
**Source:** `client`
**Status:** `planned`

| Property | Type | Description |
|---|---|---|
| `tool_section` | string | Section where player is |
| `control_type` | string | Type of control: `"play"`, `"pause"`, `"seek"`, `"speed_change"`, `"fullscreen"`, `"mute"` |
| `control_source` | string | Source of the control action (e.g., `"keyboard"`, `"button"`, `"gesture"`) |

**Common Domain Properties:** `camera` (string)

---

## Settings Events

### `settings_update`
**Trigger:** User changed a product/Tool setting.
**Source:** `client`
**Status:** `live`

| Property | Type | Description |
|---|---|---|
| `tool_section` | string | Usually `"settings"` |
| `setting_type` | string | Type of setting changed (e.g., `"severity_level_change"`, `"notification_preference"`) |
| `settings_scope` | string | Scope: `"shop"`, `"brand"`, `"user"` |
| `settings_entity` | string | Entity affected (e.g., `"camera"`, `"store"`, `"user"`) |
| `settings_properties_changed` | array | List of property names that were changed |

**Common Domain Properties:** none

---

## Notification Events

### `notification_send` — Shell/Backend responsibility ⚠️ Under review
**Trigger:** System sent a notification (WhatsApp, push, email, in-app).
**Source:** `server`
**Status:** `live`

> ⚠️ **Under review (2026-04-07):** Shell boundary not yet active for external Tools — Andrey is testing. Until confirmed, implement in the Tool and flag for review.

| Property | Type | Description |
|---|---|---|
| `notification_channel` | string | `"whatsapp"`, `"push"`, `"email"`, `"in_app"` |
| `notification_type` | string | Type (e.g., `"daily_report"`, `"review_reminder"`, `"task_assigned"`) |

**Common Domain Properties:** `notification_name` (string)

---

### `notification_click` — Shell responsibility ⚠️ Under review
**Trigger:** User clicked/interacted with a received notification.
**Replaces:** legacy `push_click`
**Source:** `client`
**Status:** `planned`

> ⚠️ **Under review (2026-04-07):** Shell boundary not yet active for external Tools — Andrey is testing. Until confirmed, implement in the Tool and flag for review.

| Property | Type | Description |
|---|---|---|
| `notification_channel` | string | `"push"`, `"whatsapp"`, `"email"`, `"in_app"` |
| `notification_type` | string | Type of notification clicked |

---

## Form and CRUD Events

### `form_submit`
**Trigger:** User submitted a form or completed a structured data entry.
**Source:** `client`
**Status:** `planned`

| Property | Type | Description |
|---|---|---|
| `tool_section` | string | Section containing the form |
| `form_name` | string | Form identifier (e.g., `"daily_journal_entry"`, `"stock_count"`, `"feedback_form"`) |
| `form_result` | string | `"success"`, `"error"`, `"partial"` |

**Common Domain Properties:** `form_fields_count` (number), `form_duration_seconds` (number), `error_message` (string)

---

### `item_create`
**Trigger:** A new record was created in the Tool (task, journal entry, stock count, etc.).
**Source:** `client` or `server`
**Status:** `planned`

| Property | Type | Description |
|---|---|---|
| `tool_section` | string | Section where item was created |
| `item_type` | string | Type: `"task"`, `"journal_entry"`, `"stock_count"`, `"feedback"` |
| `item_id` | string | Unique identifier of the created item |

---

## Orchestration Events

### `task_complete` ⚠️ Under review
**Trigger:** A task was marked as done (core Workflow Gravity event).
**Source:** `server` or `client`
**Status:** `planned`

> ⚠️ **Under review (2026-04-07):** The architectural decision about where task completion logic lives (Mixpanel event, event property, or BigQuery derivation) is pending validation with Lorena. Do not implement this event until the decision is made.

| Property | Type | Description |
|---|---|---|
| `task_id` | string | Unique task identifier |
| `task_type` | string | Type: `"review"`, `"count"`, `"feedback"`, `"daily_check"` |
| `task_completion_method` | string | `"manual"`, `"auto"`, `"ai_assisted"` |

**Common Domain Properties:** `task_duration_seconds` (number), `task_was_overdue` (boolean), `workflow_id` (string)

---

### `export_generate`
**Trigger:** A report or data export was generated.
**Source:** `server` or `client`
**Status:** `planned`

| Property | Type | Description |
|---|---|---|
| `export_type` | string | `"pdf"`, `"csv"`, `"xlsx"`, `"whatsapp_report"` |
| `export_name` | string | Human-readable export name |

---

## Identity Event

### `identify` — Shell responsibility
**Trigger:** User logged in or was identified on the platform.
**Replaces:** legacy `mp_identify`
**Source:** `client`
**Status:** `planned`

> This event uses `mixpanel.identify()`, not `mixpanel.track()`. Do NOT implement inside a Tool.

---

> **Lean catalog table:** for the one-row-per-event summary (replaces, trigger, source, status, required/optional props, observations), see [`../../3-mixpanel-tracking-general/references/mixpanel-event-catalog.md`](../../3-mixpanel-tracking-general/references/mixpanel-event-catalog.md).

**Legend:** 🔒 Shell/Backend responsibility — do not implement inside a Tool. ⚠️ Excluded from new Tools.
`live` = has real Mixpanel data. `planned` = defined in contract, not yet fired by any Tool.
