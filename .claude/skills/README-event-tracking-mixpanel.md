# Event Tracking Mixpanel — Tool Builder Guide

> If you're building a Visio OS Tool and need Mixpanel tracking, start here. This skill set handles everything end-to-end: you don't need to be a Mixpanel specialist.

---

## What this skill set does

Three skills cover the full lifecycle of Mixpanel tracking inside a Visio Tool: installing the tracking module in your repo, syncing it with the latest contract, instrumenting your screens with the right events, and consulting the contract whenever you have a question.

## The three skills

| Skill | What it does | When to use it |
|---|---|---|
| `setup-update-event-tracking` with arg `setup` | Installs the tracking module from scratch: creates `src/tracking/` with `index.ts` and the hooks, wires `usePageTracking` into the root route | Brand-new repo with no `src/tracking/` folder yet |
| `setup-update-event-tracking` with arg `update` | Syncs your existing tracking module with the latest canonical references (interfaces, factory methods, app version, routes) and scans for violations | Central references (catalog, rules, factory) were updated and you want to pull the changes |
| `implement-event-tracking` | Scans your Tool, maps every interactive element to a catalog event, proposes domain properties, generates a Tool Event Map, and writes compliant tracking code | Adding tracking to a new Tool, instrumenting a new feature, or auditing existing tracking |
| `mixpanel-tracking-general` | Serves the canonical contract docs (catalog, rules, property reference, governance, debugging guide). Invoke directly to ask questions about the contract in natural language, without going through the other skills | "What events exist?", "What are the rules?", "How do I propose a new event?", "How do I debug?" |

**Typical order:** run `setup` once on a fresh repo, then `implement-event-tracking` to instrument the screens. Re-run `update` when the central contract changes. Invoke `mixpanel-tracking-general` anytime to consult the contract.

## Rules you cannot break

- **Never invent an event name.** A finite catalog of ~19 generic events covers every interaction pattern. If nothing seems to fit, stop and [request a new event](#how-to-get-unstuck);
- `tool_name` is always present, in `snake_case`, no `visio_` prefix;
- Timestamps in ISO 8601, never Brazilian format;
- Missing values are `null`, never `"Não selecionado"` or `""`;
- `brand_name` is always an array, even with a single brand: `["subway"]`;
- `page_view` fires on every route/page change (the `setup` skill wires this for you automatically).

Full rules in [`3-mixpanel-tracking-general/references/mixpanel-tracking-rules.md`](3-mixpanel-tracking-general/references/mixpanel-tracking-rules.md).

## After implementing, always debug

Before submitting your Tool for homologation, validate the events in Mixpanel using the RC project. The [`debugging-guide.md`](3-mixpanel-tracking-general/references/debugging-guide.md) opens with a quick pre-flight checklist (confirm `createVisioTracking` is configured, `usePageTracking` is wired, every button/form/filter has a tracking call) and then walks you through validating the events in Mixpanel itself. You need access to the Mixpanel project: request it if you don't have it yet.

## How to get unstuck

- **No catalog event seems to fit** → request a new event via the governance flow in [`event-governance.md`](3-mixpanel-tracking-general/references/event-governance.md). Lorena evaluates;
- **Unsure which event or property to use** → check [`mixpanel-event-catalog.md`](3-mixpanel-tracking-general/references/mixpanel-event-catalog.md) and real-data examples in [`2-implement-event-tracking/examples/mixpanel-event-examples.md`](2-implement-event-tracking/examples/mixpanel-event-examples.md), or invoke `mixpanel-tracking-general` to ask in natural language;
- **Event doesn't appear in Mixpanel** → follow [`debugging-guide.md`](3-mixpanel-tracking-general/references/debugging-guide.md);
- **Working on a legacy product (Pista, Checkout, Player)** → those keep their legacy event names; this skill set is for new Tools only.

## Contract owners

Lorena (Product) and Andrey (Engineering). The canonical files under [`3-mixpanel-tracking-general/references/`](3-mixpanel-tracking-general/references/) are read-only: any edit goes through the governance flow in [`event-governance.md`](3-mixpanel-tracking-general/references/event-governance.md).
