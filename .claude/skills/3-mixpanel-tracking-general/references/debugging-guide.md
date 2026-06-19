# Debugging — Post-implementation Validation

> **Who this is for:** Developers and non-technical builders who implemented event tracking on a Visio Tool, Product, or Feature and need to validate it before submitting for homologation and deploying to production.
>
> **What this guide does:** Walks you through confirming that your events arrive in Mixpanel with the correct payload, in the correct format, and with every mandatory property present. Use it both while developing (against the RC project) and after the feature is live (against the Prod project).

---

## Before you start

**Request Mixpanel access:** You need access to the Mixpanel project to use the Events view. If you don't have it yet, request it from Gustavo, Lorena, or someone else on the Product team before starting validation.

**Environments**

- Use the **RC project** to validate tracking while developing or right after a pre-production deploy;
- Use the **Prod project** to confirm tracking once the feature is live in production.

The two Mixpanel projects:

- [**Visio | Plataforma do Cliente | RC**](https://mixpanel.com/project/3146297/view/3659845/app/events);
- [**Visio | Plataforma do Cliente | Prod**](https://mixpanel.com/project/3162852/view/3675356/app/events).

---

## Quick checklist — before opening Mixpanel

Run through this once before starting the validation steps below. If any item is missing, fix it in the code first; otherwise you'll be debugging implementation gaps instead of validating data quality.

- [ ] `createVisioTracking` is imported and configured in `useVisioTracking.ts` with the correct `tool_name`, `app_version`, and `getShopContext`;
- [ ] `usePageTracking` is wired into the root route — confirm a `wc_page_view` CustomEvent fires on route changes;
- [ ] Every main action button has a `trackButtonClick` call;
- [ ] Every form has a `trackFormSubmit` call on success/error;
- [ ] Filters trigger `trackFilterApply` with the full filter state.

---

## Step 1 — Enable debug mode

Debug mode activates verbose logs in the browser console and makes it easier to spot malformed events before they reach Mixpanel.

**⚠️ TO BE DEFINED:** Confirm with the team whether there is an environment variable or convention to enable `mixpanel.set_config({debug: true})` automatically in non-production environments. Until defined, enable it manually during development by adding the following line after Mixpanel initialization:

```typescript
mixpanel.set_config({ debug: true });
```

> Remove or gate this behind an environment check before deploying to production.

---

## Step 2 — Find yourself in the Events view

Mixpanel Events view shows all events from all users. To filter only yours:

1. Open your Tool in the browser;
2. Open the browser console (F12 → Console tab);
3. Run:
   ```javascript
   mixpanel.get_distinct_id()
   ```
4. Copy the returned value (your `distinct_id`);
5. In Mixpanel, go to **Data → Events**;
6. In the search bar, paste your `distinct_id` to filter only your events.

---

## Step 3 — Confirm events are reaching Mixpanel (Network tab)

Before checking the Events view, confirm the SDK is actually sending requests:

1. Open the browser DevTools (F12 → Network tab → Fetch/XHR);
2. Trigger an action in your Tool (e.g., click a button);
3. Look for a request to **`api.mixpanel.com/track`**;
4. Click the request → Payload tab → confirm the event name and properties are present;
5. Check the response status is `200`.

If the request does not appear, the event is not being fired — check the component handler and `visioTracking` configuration.

---

## Step 4 — Inspect properties in the Events view

This step has four sub-checks, going from fast to thorough:

- **4a.** Quick payload checks that apply to every event;
- **4b.** Deep checks for `page_view` (the most consequential event);
- **4c.** Spot-check the main events your Tool actually uses;
- **4d.** Run a realistic user flow to validate the sequence.

To inspect any event: in the Events view, click **`>`** to expand it and switch to **JSON mode** to see the complete raw payload.

### 4a — Quick payload checks (every event)

For each event you inspect, confirm the properties below.

| Property | What to check | Expected |
|---|---|---|
| `distinct_id` | Matches the value you captured in Step 2 with `mixpanel.get_distinct_id()`. Should NOT start with `$device:` (which means the user was never identified). | e.g., `"alessandra.portela"` |
| `tool_name` | Present, `snake_case`, no `visio_` prefix. | `"pista"`, `"checkout"`, `"payroll"` |
| `tool_section` | Present in all client events, `snake_case`. | `"home"`, `"review"`, `"store_profile"` |
| `product_name` | Present for legacy products (Pista, Checkout, Player); sent alongside `tool_name`. | `"Visio Pista"`, `"Visio Checkout"` |
| `product_subpage` | Present for legacy products; equivalent to `tool_section`. | `"Review"`, `"Home"` |
| `page_title` | Matches the visible browser tab title, in the **language you are currently using the platform in**. | `"Revisão \| Visio Pista \| Visio"` (PT), `"Review \| Visio Pista \| Visio"` (EN), `"Revisión \| Visio Pista \| Visio"` (ES) |
| `event_source` | Set appropriately for the event. | `"client"` for user-driven events, `"server"` for backend-fired events |
| `shop_context` | One of the three valid contexts. | `"shop"`, `"brand"`, or `"platform"` |
| `shop` | Consistent with `shop_context`: populated when `"shop"`, `null` when `"brand"` or `"platform"`. | `"subway-salvador-ferreira-costa"` or `null` |
| `brand_name` | Always an array, even with a single brand. | `["subway"]` |
| `$os` | Auto-captured by the SDK; matches your operating system. | `"Windows"`, `"iOS"`, `"Mac OS X"` |
| `$browser` | Auto-captured by the SDK; matches your browser. | `"Microsoft Edge"`, `"Chrome"`, `"Safari"` |
| `$region` + `$city` | Auto-captured by the SDK; together they should match where you are right now. | `"Bahia"` + `"Salvador"` |
| Date properties | ISO 8601 with timezone offset, and the offset matches what you expect for that property. | `"2026-04-06T13:00:00Z"` (UTC) or `"2026-04-06T10:00:00-03:00"` (BRT) |

**General format rules** (apply across every property of every event):

- All property names in `snake_case` English;
- Numbers as number type, not string;
- No `null` values disguised as `"Não selecionado"` or `""`;
- No `mp_*` or `$*` prefixed properties added manually from your code (the SDK auto-captures these; they are fine when present, just never send them yourself).

### 4b — Deep checks for `page_view`

`page_view` is the anchor of every navigation, funnel, and retention analysis: if it's wrong, every dashboard downstream is wrong too. Sample a few `page_view` events and verify:

- **`mp_current_url`** matches the full URL you actually visited in the browser, including query string;
- **`page_path`** matches the route portion of that URL (e.g., `/store/sub0355`), without domain or query string;
- **`tool_section`** matches the logical section name in `snake_case` (e.g., `store_profile`);
- **`page_title`** matches the visible browser tab title;
- **Contextual properties reflect what was selected at that moment:**
  - If you opened a specific store page: `shop` is the slug of that store, `brand_name` is the brand of that store, `shop_context` is `"shop"`;
  - If you had a camera filter active: the `camera` domain property reflects what you selected;
  - If you had a date filter active: the `date` domain property reflects what you selected.

If anything here is wrong, fix it before validating other events: `page_view` errors compound across every analysis.

### 4c — Spot-check the main events your Tool uses

Beyond `page_view`, pick a sample of each main event your Tool fires and inspect the payload critically. Focus on the events that drive your key analyses (e.g., `card_click`, `button_click`, `item_review`, `player_control` for video tools) — do not exhaustively check every event in the catalog, only the ones your Tool actually uses.

For each priority event, open one in the Events view, switch to JSON, and confirm:

- Every property required by the catalog is present and populated correctly;
- Domain properties reflect the **actual context of the action** (which item, which screen, which selection was active);
- No property is `null` or `""` when it should have a real value (e.g., `item_id` on `item_review`).

### 4d — Run a realistic user flow

Spot-checking individual events is necessary but not sufficient: events have to appear in the right order, without gaps or duplicates, when you actually use the Tool.

Pick a sequence of actions that exercises the priority events of your Tool. A typical flow looks like:

1. Open your Tool on a starting screen and confirm a `page_view` fires with the expected `tool_section`;
2. Click a card or item and confirm a `card_click` (or your Tool's main entry event) fires with the right `card_id` and `card_type`;
3. Navigate to another page and confirm a new `page_view` fires with the updated `page_path` and `tool_section`, keeping the store/brand context if your Tool has one;
4. Apply a filter or selection (camera, date, etc.) and confirm `filter_apply` fires with the full selection in `filter_value`;
5. Trigger the main domain action of your Tool (e.g., `item_review`, `player_control`) and confirm it fires with the right domain properties.

Verify in the Events view:

- Events appear **in the order you performed the actions**;
- **No duplicates** — two identical events in a row usually mean a `useEffect` or listener fires twice;
- **No missing events** — you did the action but nothing showed up means tracking is not wired on that handler.

If the sequence is broken or partial, go back to the code: tracking is most likely missing on some handler or firing on the wrong event.

---

## Step 5 — Cross-check with the User Profile

The User Profile gives you a chronological feed of every event from your `distinct_id`. In the Events view, click the **User icon** on any event to open it. Verify:

- The **Activity Feed** shows the sequence from Step 4d in chronological order, without gaps;
- User properties are set correctly if your Tool uses `mixpanel.people.set()`.

This view is the easiest way to confirm "did everything I just did show up in the right order?".

---

## Common issues

| Symptom | Likely cause |
|---|---|
| Event doesn't appear in Events view | Request not reaching Mixpanel — check Network tab (Step 3) |
| Event appears but properties are missing | Platform properties not being passed — check `createVisioTracking` config |
| `brand_name` appears as `"subway"` instead of `["subway"]` | Passed as string, not array — fix at the source |
| Event disappears from Mixpanel dropdowns | Events not fired in 30+ days are hidden from UI — the data is still there; search by name |
| Duplicate events in Activity Feed | Event handler firing twice — check for double `useEffect` or duplicate listeners |
