# Visio OS — Event Governance

> **Audience:** Developers, AI agents, Builders
> **Purpose:** Defines what to do when no catalog event fits a user interaction, and how to propose a new event.

---

## The rule

The 19 catalog events cover all standard interaction patterns. **Never create a new event name without going through this process.** Unauthorized event names break cross-tool analyses and pollute the Mixpanel project.

---

## Flow: when no catalog event fits

### Step 1 — Confirm no catalog event fits

Before flagging, verify you have genuinely exhausted all options:

- Re-read the full catalog (`mixpanel-event-catalog.md`) — consider events you haven't used before
- Consider using a broader event with a domain property to capture the specificity (e.g., `button_click` with `action: "reorder_items"` instead of a hypothetical `item_reorder`)
- Check if the interaction is a variation of an existing event, not a truly new pattern

If after this review no event fits: proceed to Step 2.

---

### Step 2 — Submit a new event request

Prepare a request with the following information:

```
Tool: [tool_name]
Screen: [tool_section where the interaction happens]
User action: [describe exactly what the user does]
Why no catalog event fits: [explain why each closest event was ruled out]
All user actions in this screen: [list every action the user can take on this screen]
Task completion criteria: [what defines success for the user on this screen]
```

Send the request to **Lorena** for evaluation.

---

### Step 3 — Evaluation (Lorena)

Lorena evaluates the request and decides one of:

- **Use an existing event** — the request reveals a mapping that wasn't obvious; builder is instructed on which event to use
- **Approve a new event** — the interaction pattern genuinely has no equivalent in the catalog; a new event is added
- **Defer** — the interaction is edge-case enough that it should be discussed with the broader team before a decision

---

### Step 4 — If a new event is approved

1. **Lorena updates the catalog** — adds the new event to `mixpanel-event-catalog.md` with full documentation: trigger, source, required properties, common domain properties. Status is set to `planned`.

2. **Dev implements** — the responsible developer implements the event at the infrastructure level, ensuring it fires correctly before any Tool can use it.

3. **Dev updates the event status to `live`** in the catalog after implementation.

4. **Builder installs tracking** — once the event is `live`, the builder follows the standard workflow in `agent-instructions.md` to add tracking calls in their Tool.

5. **Communicate to other builders** — ⚠️ **TO BE DEFINED:** mechanism for communicating new catalog events to the builder community.

---

### Step 5 — Formal record

New events approved must be recorded. ⚠️ **TO BE DEFINED:** where approvals are formally registered (e.g., ADR, shared document).

---

## What makes a good new event candidate

A new event is justified when:

- The interaction pattern is genuinely new (not a variation of an existing one)
- It will appear in multiple Tools over time (not a one-off)
- It provides analytical value that cannot be captured by an existing event + domain property

A new event is NOT justified when:

- It is a Tool-specific name for an existing pattern (e.g., `payroll_submit` instead of `form_submit`)
- It can be captured with a domain property on an existing event
- It is fired only once in a single Tool with no expected reuse
