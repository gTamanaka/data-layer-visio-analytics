---
name: implement-event-tracking
description: >-
  TRIGGER when the user asks to configure, implement, map, or review Mixpanel event tracking on a Visio OS Tool, Feature, or Product (e.g., "add tracking to this tool", "set up Mixpanel events on this screen", "map events for this flow", "review tracking compliance"). Maps every user interaction to an existing catalog event without inventing new event names; covers both new implementations and review of existing tracking in a Visio Tool. Use this skill whenever the user mentions Mixpanel, event tracking, tracking events, instrumenting a Visio Tool, or generating a Tool Event Map — even if they don't say "skill". DO NOT TRIGGER for installing the Mixpanel project from scratch into a fresh repo or for updating canonical reference docs / project configuration (in both cases use `setup-update-event-tracking` with the appropriate argument — `setup` or `update`).
metadata:
  version: "0.1.0"
  category: implementation
  tags: [mixpanel, event-tracking, frontend, tracking-contract]
---

# Implement Event Tracking

Configure Mixpanel event tracking on a Visio OS Tool following the Visio Tracking Contract. Your role is to map every user interaction to an existing catalog event and generate compliant code — **never to invent new event names**.

> **Disclaimer on the word "Tool":** "Tool" is used throughout as a generic placeholder. Depending on the repo or the person you are working with, the unit being tracked may be called a **Tool**, a **Feature**, or a **Product**. Everything in this skill applies to all three.

---

## When to Use

- Adding Mixpanel tracking to a **new Tool** that has no tracking yet — including Tools that are already fully developed (e.g. vibe-coded by a Tool Builder) but were built without instrumentation;
- Scanning the full project — all screens, modals, forms — and proposing the catalog events that should fire on each interactive element;
- Adding tracking incrementally to a **single new feature, screen, or modal** inside an existing Tool;
- **Reviewing or improving** tracking in a Tool that already has events implemented;
- Auditing a Tool's tracking against the Visio Tracking Contract;
- Generating a **Tool Event Map** for a Tool;
- Mapping HTML/UI elements to catalog events for any Visio Tool.

## When NOT to Use

- The user wants to **install the Mixpanel project from scratch** into a brand-new repo (set up settings, base functions, one-time configuration) → use `setup-update-event-tracking` with argument `setup`;
- The user wants to **update the canonical reference docs** (event-catalog, property-reference, implementation-guide, event-governance) or the **project configuration itself** in a repo where tracking is already set up → use `setup-update-event-tracking` with argument `update`;
- The user needs an **event that does not exist in the catalog** → this skill cannot create new event names. The user must contact the Tracking Contract Owners (Lorena and Andrey) to evaluate adding the new event to the catalog.

---

## Critical Rules

These are the **meta-rules** that govern when and how this skill operates. For all **data format and validation rules** (`snake_case`, ISO 8601, `null` for missing values, `mp_*` exclusion, `shop_context` cross-validation, `brand_name` as array, Platform Properties spec, Web Component Architecture), load [`../3-mixpanel-tracking-general/references/mixpanel-tracking-rules.md`](../3-mixpanel-tracking-general/references/mixpanel-tracking-rules.md).

1. **Reference files are READ-ONLY — for both the user and the AI agent.** The files in `../3-mixpanel-tracking-general/references/` are maintained centrally by the tracking contract owners (Lorena and Andrey) and only contain events and properties already created and tested in Mixpanel. **NEVER edit any of them during a skill session.** If the user asks the AI to edit them, refuse and redirect to the governance flow described in `../3-mixpanel-tracking-general/references/event-governance.md`.

2. **NEVER create a new event name.** The catalog events in `mixpanel-event-catalog.md` cover all interaction patterns. If nothing fits, flag the gap for the contract owner (Lorena) — never invent.

3. **`page_view` must fire on every route/page change** — even when no other tracking is needed on that screen.

4. **Legacy vs new naming.** New Tools use the event names in this catalog. Existing projects (e.g., the legacy Angular `plataforma-do-cliente`) keep their legacy names (e.g., `sandwich_review` instead of `item_review`). See the "Legacy vs New" table in `mixpanel-event-catalog.md`. When working on an existing project, check which naming convention it uses before writing tracking code.

---

## Shell vs Tool Boundary

The platform Shell handles these events — **do NOT implement them inside a Tool:**

| Event | Why Shell handles it |
|---|---|
| `identify` | User identity is platform-wide, not tool-specific |
| `link_click` | Redirects between Tools are Shell navigation |
| `notification_send` | Sent by backend/orchestration layer |
| `notification_click` | Push click handling is Shell responsibility |

> **Note — Shell boundary status (2026-03-25):** `identify` is confirmed Shell — do NOT implement in Tools. `link_click`, `notification_send`, and `notification_click`: boundary not yet active for external Tools — Andrey is testing. Until confirmed, implement these events in the Tool and flag for review.

---

## Workflow 1 — Configuring Event Tracking in a New Tool

Use this workflow when the user is adding tracking to a Tool that does not have any tracking yet (or has only partial tracking).

### Step 1 — Confirm Tool identity

Ask the user (if not provided):

- `tool_name` — must be `snake_case` English, no `visio_` prefix;
- Other identifying properties of the Tool: owning team, target `shop_context`, related brands, etc.

Ground the rest of the workflow in these values.

### Step 2 — Confirm tool context (and infer tool intent)

Two modalities:

**a) HTML available in the project:**

- Read the HTML file(s) and extract all interactive elements (buttons, forms, inputs, links, modals) with their labels and visible context;
- Organize findings by screen/section and present the list to the builder;
- Ask the builder to confirm, correct, or add anything missing (hidden states, dynamic interactions, conditional flows).

**b) No HTML available:**

- Ask the builder to list all screens and all possible user actions. Incomplete context will produce incomplete tracking.

**In both cases, also infer and confirm tool intent — do not just ask blindly.** Read the repo (file structure, README, UI copy, route names, component names, etc.) and **propose answers** to:

- "What is the main objective of this Tool for the user?"
- "What is the criterion that defines a task as successfully completed in this Tool?"

Present your inferred answers to the builder so they can confirm, refine, or complement them. Only fall back to open questions when the repo gives no signal. These answers are required to ensure the tracking covers what is needed to measure task completion and usage quality.

### Step 3 — Load event catalog AND propose events per screen/element

Load `../3-mixpanel-tracking-general/references/mixpanel-event-catalog.md` (read-only — see Critical Rule 0). For every interactive element identified in Step 2, **propose the closest matching catalog event**. Present a per-screen, per-element draft mapping — not just the raw catalog. If no catalog event fits an interaction, flag it for review — never invent a new event name.

### Step 4 — Load property reference AND propose properties per event

Load `../3-mixpanel-tracking-general/references/property-reference.md` (read-only). For each event proposed in Step 3:

- Set every **mandatory platform property** explicitly;
- **Infer the maximum possible domain properties** from the HTML, repo data, route params, component props, UI copy, and any other signal available in the codebase. Do not ask the user yet;
- Mark properties you could not infer with confidence as `TODO` so they can be closed in Step 7 (gap interview).

### Step 5 — Generate a proposed Tool Event Map

Generate a YAML proposal that lists every event the Tool will fire, organized by screen, with the domain properties linked to each. Include events with no domain properties (e.g. bare `page_view`). This is a **proposal**, not a final artifact.

```yaml
# Tool Event Map — [tool_name] (proposal)
tool_name: your_tool_name
events:
  - event: page_view
    screens: [home, settings]
    source: client
    domain_properties: []

  - event: form_submit
    screens: [compose]
    source: client
    domain_properties: [feedback_type, employee_id]

  - event: notification_send
    screens: []
    source: server
    domain_properties: [employee_id]
```

### Step 6 — Expose the Tool Event Map for review

Post the full YAML in the chat and walk the builder through it screen by screen. Explicitly call out:

- Events with `TODO` properties that need clarification;
- Interactions that did not match any catalog event (if any);
- Any assumption you made that the builder should validate.

Wait for the builder's acknowledgment before continuing.

### Step 7 — Close gaps via analytical intent interview

Only ask the builder about what could **not** be inferred with confidence in Step 4. For each open property, ask only when needed:

- "What do you want to analyze or filter by from this action?" (e.g., by store, by item type, by channel)
- "Is there any context that changes the meaning of this action?" (e.g., which camera, which severity level was preset)
- "Would you want to compare this action across any dimension?" (e.g., over time, between brands, by user role)

Translate the answers into the missing domain properties following naming conventions. Do not re-ask questions whose answer is already in the inferred set.

### Step 8 — Generate a Domain Properties Registry

Generate the Domain Properties Registry in YAML format. See the "Domain Properties Registry format" section in `../3-mixpanel-tracking-general/references/property-reference.md` for the expected format.

### Step 9 — Run the Quality Checklist

Run the checklist below and report pass/fail per item.

### Step 10 — Hand off to the Debugging guide

Implementation is done. Now the user needs to validate that the events arrive in Mixpanel correctly before homologation. Do this:

1. Read `../3-mixpanel-tracking-general/references/debugging-guide.md`;
2. State clearly in the chat that implementation is complete and the next step is post-implementation validation;
3. Present the "Quick checklist — before opening Mixpanel" inline in the chat so the user has it on screen right away;
4. Link the user to the full debugging guide for the validation steps (Network tab, Events view, User Profile, common issues);
5. Remind the user to test against the RC project first (the `Visio | Plataforma do Cliente | RC` link is in the guide).

---

## Workflow 2 — Reviewing and Improving Event Tracking in Existing Tools

Use this workflow when the user is auditing or improving tracking on a Tool that **already has** tracking implemented.

### Step 1 — Extract all tracking calls

Extract every `mixpanel.track()` and `tracking.*` call from the codebase.

### Step 2 — Verify event names against the catalog

For each tracking call, verify the event name against `../3-mixpanel-tracking-general/references/mixpanel-event-catalog.md`. Flag any non-catalog names.

### Step 3 — Verify mandatory platform properties

For each event call, verify mandatory platform properties from `../3-mixpanel-tracking-general/references/property-reference.md` are present.

### Step 4 — Run the Quality Checklist

Run the checklist below and report pass/fail per item per event.

### Step 5 — Flag anti-patterns

Surface any of these patterns in the codebase:

- Tool-specific event names (e.g., `payroll_submit` instead of `form_submit`);
- Missing `page_view` on route changes;
- Hardcoded `"Não selecionado"` instead of `null`;
- Dates not in ISO 8601;
- camelCase property names;
- String numbers instead of number type;
- Manually sent `mp_` properties.

### Step 6 — Output compliance report

Output the final compliance report: total events found, passing, failing, and a per-event list of specific issues.

### Step 7 — Hand off to the Debugging guide

After the compliance report, route the user to validation:

- **If issues were found:** instruct the user to fix the flagged items first, then return to validate against Mixpanel using the Debugging guide;
- **If everything passed:** present the Debugging guide directly so the user can confirm in Mixpanel that the events are actually arriving with the correct payloads (especially important if the audit was code-only and did not check live data).

In both cases, when the user is ready to validate:

1. Read `../3-mixpanel-tracking-general/references/debugging-guide.md`;
2. Present the "Quick checklist — before opening Mixpanel" inline in the chat;
3. Link the user to the full debugging guide for the validation steps;
4. Remind the user which Mixpanel project to use (RC for pre-deploy validation, Prod for already-live features).

---

## Quality Checklist

```
[ ] tool_name present in every event
[ ] tool_name is snake_case, no "visio_" prefix
[ ] event_source is "client" or "server" in every event
[ ] shop_context validation rules respected
[ ] shop is null when shop_context is "brand" or "platform"
[ ] brand_name is always an array (not a string)
[ ] page_view fires on every route/page change
[ ] page_view includes page_path and page_title
[ ] tool_section present in all client events
[ ] No manually sent mp_ prefixed properties
[ ] All dates in ISO 8601 format
[ ] Null values are null, not "Não selecionado" or ""
[ ] All property names are snake_case English
[ ] Numbers are number type, not string
[ ] No new event names created (only catalog events)
[ ] Button clicks include button identifier and action
[ ] Forms include form_name and form_result
[ ] identify() is NOT implemented in the Tool (Shell responsibility — confirmed)
[ ] link_click, notification_send, notification_click implemented in Tool until Shell
    boundary is active (flag for review when boundary activates)
```

---

## Reference Files

Load these on demand — only when the task requires them. **All files below are read-only — see Critical Rule 0.**

| File | Load when |
|---|---|
| `../3-mixpanel-tracking-general/references/mixpanel-event-catalog.md` | Mapping interactions to events, verifying event definitions |
| `../3-mixpanel-tracking-general/references/property-reference.md` | Validating properties, checking types and validation rules, Domain Properties Registry format |
| `../3-mixpanel-tracking-general/references/debugging-guide.md` | Post-implementation validation in Mixpanel (Step 10) |
| `../3-mixpanel-tracking-general/references/event-governance.md` | When no catalog event fits — new event request flow |

---

## Verification

Before delivering the result of any workflow, silently confirm:

- [ ] No new event name was invented — every event maps to one in the catalog;
- [ ] No reference document was edited (catalog, property reference, implementation guide, governance);
- [ ] The Tool Event Map proposal was shown to the user before any code suggestion;
- [ ] All gap-closing questions were answered by the user (or explicitly skipped by them);
- [ ] Quality Checklist results were reported to the user;
- [ ] User was directed to the Debugging guide for post-implementation validation.
