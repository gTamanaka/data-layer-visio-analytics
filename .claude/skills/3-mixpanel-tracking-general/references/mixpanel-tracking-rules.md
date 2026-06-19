# Mixpanel Tracking Rules — Visio OS Tracking Contract

These rules apply to **all** Mixpanel tracking work on Visio OS Tools, regardless of which skill is active (`setup-update-event-tracking`, `implement-event-tracking`, or `mixpanel-tracking-general`). They cover **how to format and validate tracking data** — the spec layer of the contract.

Meta-rules about skill behavior (when to refuse, when to flag, when to redirect, never invent event names) live inline in each skill's `SKILL.md` under the `Critical Rules` section.

**Load this file** whenever you are implementing, validating, or reviewing tracking code in a Visio Tool.

---

## Platform Properties (auto-filled by `buildPlatformProps` — never set per-call)

- `tool_name` — snake_case, no `visio_` prefix (e.g., `"orchestration"`, `"pista"`)
- `event_source` — `"client"` | `"server"`
- `app_version` — semver, keep in sync with package.json
- `tool_section` — current page/section in snake_case (passed per-call)
- `shop_context` — `"shop"` | `"brand"` | `"platform"` **(under review by Lorena and Andrey — origin of this rule unclear; to be revisited)**
- `shop` — string or null
- `brand_name` — string[] or null (**always array**, even single brand: `["subway"]`)

## shop_context Cross-validation **(under review by Lorena and Andrey — origin of this rule unclear; to be revisited)**

| shop_context | shop | brand_name |
|---|---|---|
| `"shop"` | ≠ null | ≠ null |
| `"brand"` | null | ≠ null |
| `"platform"` | null or any | null or any |

## Domain Property Rules

- `snake_case` English only
- Missing values: `null` (never `""`, never `"Not selected"`)
- Booleans: `is_`, `was_`, or `has_` prefix
- Timestamps: ISO 8601 (`"2026-03-18T14:30:00Z"`)
- Never send `mp_*` properties (auto-captured by SDK)

## Web Component Architecture

Shell initializes Mixpanel on `window.mixpanel`. The Tool calls it directly — `window` is shared between Shell and Shadow DOM.

`page_view` is sent via `CustomEvent('wc_page_view')` on `window` on every route change — the Shell listens and forwards to Mixpanel.
