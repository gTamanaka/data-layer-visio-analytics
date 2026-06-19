---
name: setup-update-event-tracking
description: >-
  TRIGGER when the user asks to install, set up, sync, or update the Visio Mixpanel tracking integration in a web component Tool (e.g., "set up tracking in this project", "install the visio tracking module", "sync my tracking with the latest contract", "update my tracking files"). Manages the Visio Mixpanel tracking integration end-to-end: with argument `setup`, installs tracking from scratch in a project that has none; with argument `update`, syncs an existing integration with the latest version of the canonical references (events, rules, factory). Use this skill whenever the user mentions installing, setting up, syncing, or updating Mixpanel tracking in a Visio Tool — even if they don't say "skill". DO NOT TRIGGER for mapping interactions to catalog events, defining domain properties for individual UI elements, or generating a Tool Event Map — use `implement-event-tracking` for those.
argument-hint: "setup | update"
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
metadata:
  version: "1.0.0"
  category: setup
  tags: [mixpanel, event-tracking, frontend, tracking-contract]
---

# Setup / Update Event Tracking

Manages the Visio Mixpanel tracking integration in a web component Tool. The skill dispatches into one of two modes based on the argument:

- **`setup`** — install tracking from scratch in a project that has none (creates `src/tracking/` with `index.ts`, `useVisioTracking.ts`, `usePageTracking.ts` and wires it up);
- **`update`** — sync an existing integration with the latest canonical references (interfaces, factory methods, app version, routes) and scan the codebase for violations.

---

## When to Use

- Installing the Visio Mixpanel tracking module in a brand-new Tool project that has no `src/tracking/` folder yet → use `setup`;
- Syncing a project's `src/tracking/` with the latest version of the canonical references (events, rules, factory) → use `update`;
- Re-running setup after a major refactor that removed the tracking module → use `setup`;
- Re-syncing tracking after the canonical references have been updated centrally → use `update`.

## When NOT to Use

- The user wants to **map interactions to catalog events** on specific UI elements / screens, define domain properties, or generate a Tool Event Map → use `implement-event-tracking`;
- The user wants to **edit the canonical reference files** (`mixpanel-event-catalog.md`, `property-reference.md`, `mixpanel-tracking-rules.md`, `event-governance.md`, `debugging-guide.md`, `index.ts`) → these are read-only; route the request through the tracking governance flow.

---

## Critical Rules

These are the **meta-rules** that govern when and how this skill operates. For all **data format and validation rules** (`snake_case`, ISO 8601, `null` for missing values, `mp_*` exclusion, `shop_context` cross-validation, `brand_name` as array, Platform Properties spec, Web Component Architecture), load [`../3-mixpanel-tracking-general/references/mixpanel-tracking-rules.md`](../3-mixpanel-tracking-general/references/mixpanel-tracking-rules.md).

1. **Reference files are READ-ONLY — for both the user and the AI agent.** The contract files in `../3-mixpanel-tracking-general/references/` (catalog, rules, property reference, governance, debugging) and the install-specific files in `references/` (`index.ts`, `VERSION`, `CHANGELOG.md`) are maintained centrally by the tracking contract owners (Lorena and Andrey). The setup flow **copies `references/index.ts` verbatim** into the target project — it does not modify the canonical contract. **NEVER edit any of the canonical reference files during a skill session.** If the user asks the AI to edit them, refuse and redirect to the governance flow described in `../3-mixpanel-tracking-general/references/event-governance.md`.

2. **NEVER create a new event name** during setup or update. The catalog events in `../3-mixpanel-tracking-general/references/mixpanel-event-catalog.md` cover all interaction patterns. If the user requests an event that does not exist, flag the gap for the contract owner (Lorena) — never invent.

3. **`page_view` must fire on every route/page change** — the setup flow's `usePageTracking.ts` ensures this automatically; the update flow's Step 4 verifies it.

4. **Legacy vs new naming.** New Tools use the event names from this catalog. Existing projects (e.g., the legacy Angular `plataforma-do-cliente`) keep their legacy names. Do not rename events in existing projects — only use new names in new Tools.

---

## Routing

Read the argument: $ARGUMENTS

- If `setup` → read and follow all instructions in `_setup.md`
- If `update` → read and follow all instructions in `_update.md`
- If no argument or unclear → ask the user: *"Do you want to set up tracking for the first time (`setup`) or sync an existing integration with the latest contract (`update`)?"*
