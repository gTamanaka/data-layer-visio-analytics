---
name: mixpanel-tracking-general
description: >-
  TRIGGER when the user asks about the Visio Mixpanel tracking contract itself — the event catalog, formatting and validation rules, property reference, debugging procedure, or the governance flow for proposing a new event (e.g., "what events exist?", "what are the tracking rules?", "how do I debug Mixpanel events?", "what's the process for adding a new event to the catalog?", "show me the property reference"). Also serves as the canonical shared reference loaded by the other Mixpanel tracking skills (`setup-update-event-tracking` and `implement-event-tracking`) via relative paths to `references/`. DO NOT TRIGGER to install the tracking module in a project (use `setup-update-event-tracking` with `setup`) or to instrument a Tool's interactions with events (use `implement-event-tracking`).
allowed-tools: Read
metadata:
  version: "1.0.0"
  category: reference
  tags: [mixpanel, event-tracking, tracking-contract, reference]
---

# Mixpanel Tracking — General Reference

Canonical shared reference for the Visio Mixpanel tracking contract. This skill carries no workflow of its own — it exists to serve the contract documents to:

- a **user** who wants to consult the contract directly (catalog, rules, debugging, governance);
- the **other tracking skills** (`setup-update-event-tracking` and `implement-event-tracking`), which read files from `references/` via relative paths when their own workflows need contract data.

---

## What this skill provides

| File | Content |
|---|---|
| [`references/mixpanel-event-catalog.md`](references/mixpanel-event-catalog.md) | The canonical catalog of generic events that all Visio Tools share |
| [`references/mixpanel-tracking-rules.md`](references/mixpanel-tracking-rules.md) | Format and validation rules: `snake_case`, ISO 8601, `null` for missing values, `mp_*` exclusion, `shop_context` cross-validation, `brand_name` as array, Platform Properties spec, Web Component Architecture |
| [`references/property-reference.md`](references/property-reference.md) | 3-layer property architecture (auto-captured / platform / domain), validation rules, and the expected format for the Domain Properties Registry |
| [`references/event-governance.md`](references/event-governance.md) | Flow to follow when no catalog event fits an interaction — how to propose a new event to the contract owners |
| [`references/debugging-guide.md`](references/debugging-guide.md) | Post-implementation validation procedure in Mixpanel (Network tab, Events view, User Profile, common issues) |

---

## How to use

### As a user

Invoke this skill to consult the contract directly. Typical questions it can answer:

- "What events exist in the catalog?" → read `references/mixpanel-event-catalog.md`;
- "What are the tracking rules for `brand_name` / dates / null values?" → read `references/mixpanel-tracking-rules.md`;
- "How do I propose a new event?" → read `references/event-governance.md`;
- "How do I validate my events after implementing them?" → read `references/debugging-guide.md`;
- "What properties does every event need?" → read `references/property-reference.md`.

Load only the relevant file for the question — do not preload everything.

### As another skill

The other Mixpanel tracking skills reference this skill's files by relative path. From either `1-setup-update-event-tracking/` or `2-implement-event-tracking/`, the path is:

```
../3-mixpanel-tracking-general/references/<filename>
```

This works because the Amaru installation places all skills in the set side-by-side under `.claude/skills/`.

---

## Critical rules

1. **Read-only.** All files in `references/` are maintained by the tracking contract owners (Lorena and Andrey). NEVER edit them during a skill session. If the user asks to edit them, refuse and redirect to the governance flow in `references/event-governance.md`;

2. **No event creation.** The catalog covers all interaction patterns. If a use case seems to need a new event, route through `references/event-governance.md` — never invent.
