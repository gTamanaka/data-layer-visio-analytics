# Visio OS — Property Reference

> **Audience:** Developers, AI agents, Builders

---

## Property Architecture

Every property sent with an event belongs to one of three layers:

```
┌─────────────────────────────────────────────────┐
│        LAYER 3: DOMAIN                          │
│   Tool-specific. Defined by the builder.        │
│   e.g., camera, severity_level                  │
├─────────────────────────────────────────────────┤
│        LAYER 2: PLATFORM                        │
│   Mandatory for ALL events of ALL Tools.        │
│   Defined by this contract.                     │
├─────────────────────────────────────────────────┤
│        LAYER 1: AUTO-CAPTURED (SDK)             │
│   Sent automatically by the Mixpanel SDK.       │
│   No implementation needed.                     │
└─────────────────────────────────────────────────┘
```

---

## Layer 1 — Auto-captured by Mixpanel SDK

These properties are collected automatically. **Do not implement them** — they appear on every event without any code.

| Property | Type | Description |
|---|---|---|
| `mp_os` | string | OS: Windows, iOS, Android, Mac OS X |
| `mp_browser` | string | Browser: Chrome, Safari, Firefox |
| `mp_browser_version` | string | Browser version |
| `mp_device` | string | Device (iPhone, Android, null for desktop) |
| `mp_device_id` | string | Unique device/session ID |
| `mp_screen_width` | number | Screen width in pixels |
| `mp_screen_height` | number | Screen height in pixels |
| `mp_region` | string | State/region (e.g., "São Paulo") |
| `mp_city` | string | City |
| `mp_country_code` | string | Country code (e.g., "BR") |
| `mp_current_url` | string | Full current page URL |
| `mp_referrer` | string | Referrer URL |
| `mp_lib` | string | Library used (always `"web"`) |
| `mp_duration` | number | Time spent on previous page (seconds) |
| `distinct_id` | string | Unique user ID (after identify) |

> **Never send `mp_` prefixed properties manually.** Sending duplicates may cause conflicts.

---

## Layer 2 — Platform Properties (Mandatory)

These are **required in EVERY event of EVERY Tool**. They are the backbone of cross-tool analysis.

### 2.1 Global mandatory properties

Present in **100% of events**, no exception.

| Property | Type | Validation | Description |
|---|---|---|---|
| `tool_name` | string | `snake_case`, no `visio_` prefix | Tool name. e.g., `"pista"`, `"checkout"`, `"payroll"` |
| `event_source` | string | Enum: `"client"`, `"server"` | Event origin |
| `app_version` | string | Semver: `"X.Y.Z"` | Platform version |

**`tool_name` rules:**
- Always `snake_case` English
- No `visio_` prefix — the Visio context is already implied
- Valid: `"pista"`, `"checkout"`, `"player"`, `"payroll"`, `"stock_counting"`, `"feedback"`, `"manager_journal"`
- Invalid: ~~`"Visio Pista"`~~, ~~`"visio_checkout"`~~, ~~`"VisioPlayer"`~~

### 2.2 Operational context properties

Present in all events. Define **where** the action happens in the organizational hierarchy.

| Property | Type | Validation | Description |
|---|---|---|---|
| `shop_context` ⚠️ | string | Enum: `"shop"`, `"brand"`, `"platform"` | Operational context level — **under review** |
| `shop` | string \| null | `slug-format` or `null` | Store identifier. `null` if `shop_context` ≠ `"shop"` |
| `brand_name` | string[] \| null | Array of strings or `null` | Associated brands. `null` only if `shop_context` = `"platform"` |

> ⚠️ **`shop_context` under review (2026-04-08):** Applicability for Tool tracking is being validated — Tools operate in shop or multi-shop context, but the need for a `"platform"` level is not yet confirmed. `shop` and `brand_name` remain required.

**Cross-validation rules:**

```
IF shop_context = "shop"
  → shop MUST NOT be null
  → brand_name MUST NOT be null

IF shop_context = "brand"
  → shop MUST be null
  → brand_name MUST NOT be null

IF shop_context = "platform"
  → shop MUST be null
  → brand_name MAY be null
```

**`shop` format:** Lowercase slug with hyphens: `"subway-teresina-saci"`. No spaces, no special characters.

**`brand_name` format:** Always an array, even with one brand: `["subway"]`. All lowercase.

### 2.3 Navigation properties (client events only)

Required only for `event_source: "client"` events.

| Property | Type | Required | Description |
|---|---|---|---|
| `tool_section` | string | ✅ All client events | Section/page of the Tool. e.g., `"review"`, `"dashboard"`, `"settings"` |
| `page_path` | string | ✅ On `page_view` | URL path without domain. e.g., `"/checkout/review"` |
| `page_title` | string | ✅ On `page_view` | Browser page title |

### 2.4 UTM properties (when available)

Required when access came from a tracked link (WhatsApp, email, push).

| Property | Type | Description |
|---|---|---|
| `utm_source` | string \| null | Traffic source |
| `utm_medium` | string \| null | Traffic medium |
| `utm_campaign` | string \| null | Campaign name (`snake_case`) |
| `utm_term` | string \| null | Search term |
| `utm_content` | string \| null | Content variation |

---

## Layer 3 — Domain Properties (Tool-specific)

Tool-specific properties defined by the builder. The contract prescribes naming rules, not the properties themselves.

### Naming rules for domain properties

| Rule | Correct | Incorrect |
|---|---|---|
| Always `snake_case` | `severity_level` | ~~`severityLevel`~~, ~~`Severity Level`~~ |
| In English | `review_reason` | ~~`motivo_revisao`~~ |
| Descriptive prefix when ambiguous | `preset_severity_level`, `user_review_severity_level` | ~~`level1`~~, ~~`level2`~~ |
| No obscure abbreviations | `classification_score` | ~~`cls_scr`~~ |
| Booleans with `is_`, `was_`, or `has_` | `is_overdue`, `was_reviewed`, `has_media` | ~~`overdue`~~, ~~`reviewed`~~ |
| Timestamps in ISO 8601 | `"2026-02-09T13:08:48Z"` | ~~`"09/02/2026 13:08"`~~ |
| Numbers as number type | `classification_score: 60` | ~~`classification_score: "60"`~~ |
| Enums in lowercase snake_case | `"approved"`, `"rejected"` | ~~`"Approved"`~~, ~~`"REJECTED"`~~ |

### Domain Properties Registry format

When a Tool defines domain properties, register them in this YAML format:

```yaml
# Domain Properties Registry — [tool_name]
tool_name: pista
domain_properties:
  - name: camera
    type: string
    description: Camera identifier (e.g., "pista-balcao-sub0355")
    events: [page_view, item_review, property_add, card_click, player_control]
    required: true

  - name: classification_score
    type: number
    description: AI confidence score (0-100) for sandwich classification
    events: [item_review]
    required: false

  - name: review_reason
    type: string
    description: Reason for rejecting a sandwich (e.g., "Excesso de salada")
    events: [item_review]
    required: false  # only when review_category = "rejected"

  - name: item_timestamp
    type: string (ISO 8601)
    description: Original capture timestamp of the item
    events: [item_review, property_add]
    required: true
```

---

## Full Validation Table

| Validation | Rule | Type |
|---|---|---|
| `tool_name` present | Must exist and not be empty | Blocking |
| `tool_name` format | Must be `snake_case`, no `visio_` prefix | Blocking |
| `event_source` valid | Must be `"client"` or `"server"` | Blocking |
| `shop_context` valid | Must be `"shop"`, `"brand"`, or `"platform"` | Blocking |
| `shop_context` ↔ `shop` consistency | If `shop_context = "shop"`, `shop` cannot be null | Blocking |
| `shop_context` ↔ `brand_name` consistency | If `shop_context = "platform"`, `brand_name` may be null | Warning |
| `app_version` format | Must follow semver `X.Y.Z` | Warning |
| `brand_name` format | Must be array of lowercase strings | Warning |
| `shop` format | Must be slug (lowercase, hyphens) | Warning |
| Timestamps ISO 8601 | All date fields must follow ISO 8601 | Warning |
| No manual `mp_` properties | No property with `mp_` prefix sent manually | Warning |
| `tool_section` present in client events | If `event_source = "client"`, `tool_section` required | Blocking |
| Names in `snake_case` | All domain properties must use `snake_case` | Warning |
| Correct types | Numbers as number, booleans as boolean | Warning |

---

## Anti-patterns

| Anti-pattern | Why it's bad | What to do instead |
|---|---|---|
| Create property `product_name` | Legacy — now it's `tool_name` | Use `tool_name` |
| Send `brand_name` as string | Inconsistent with the standard | Send as array: `["subway"]` |
| Dates in Brazilian format | Not universally parseable | Use ISO 8601: `"2026-02-09T13:08:48Z"` |
| Send `"Não selecionado"` as value | Data with no analytical meaning | Send `null` |
| Create new event per Tool | Breaks the generic model | Use existing event + `tool_name` |
| Send `mp_duration` manually | Conflicts with auto-capture | Let the SDK handle it |
| Use camelCase in properties | Inconsistent with the standard | Use `snake_case` |
| Send `shop: "Não selecionado"` | Dirty data in the database | Send `shop: null` with `shop_context: "brand"` |
