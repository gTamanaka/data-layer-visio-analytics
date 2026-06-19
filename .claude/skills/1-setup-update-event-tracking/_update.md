# Update — Sync Event Tracking with the Latest Contract

> **Run this whenever you update the `references/` folder.**
> For projects without tracking yet, run `/tracking setup` instead.

Syncs the project code with the latest tracking contract.

## Step 1 — Check Version

Read `references/VERSION`.

Read the `@tracking-context-version` comment on the first line of `src/tracking/index.ts`.

If versions match, inform the user that tracking is already up to date and stop.

If they differ, read `references/CHANGELOG.md` and list the changes between versions for the user. Use the changelog as a priority guide for the steps below.

## Step 2 — Update `src/tracking/index.ts`

Read both `references/index.ts` and `src/tracking/index.ts`. Compare them:

### Interfaces
For each exported interface in `context/index.ts`:
- **Missing in project** → add the full interface
- **Present but with different props** → for each prop in context:
  - Prop missing in project → add it
  - Prop changed from optional to required → update and warn the user (may break existing call sites)
  - Prop type changed → update and warn the user (list affected files for manual review)

### Factory methods
For each `trackXxx()` in the `createVisioTracking` return object in `context/index.ts`:
- **Missing in project** → add it
- **Present but with a different signature** → update it
- **Do NOT remove methods** that exist in the project but not in context — they may be local customizations

### Version comment
Update the `@tracking-context-version` comment at the top of the file to the current context version.

## Step 3 — Check App Version

Compare `APP_VERSION` in `src/tracking/useVisioTracking.ts` against the `version` field in `package.json`. Update if stale.

## Step 4 — Check Routes

In `src/tracking/usePageTracking.ts`, verify `getSectionFromPath()` has a case for every route in `src/routes/` (except `__root`). Add any missing cases.

## Step 5 — Scan for Violations

Search `src/` for tracking calls (`.track(`, `tracking.track`) and check each one:

| Rule | Anti-pattern | Fix |
|---|---|---|
| No invented event names | `track('custom_event', ...)` | Map to the nearest catalog event |
| Timestamps ISO 8601 | `"18/03/2026"` | `"2026-03-18T14:30:00Z"` |
| Missing = null | `""`, `"Not selected"` | `null` |
| No `mp_*` props | `{ mp_os: ... }` | Remove |
| brand_name is array | `brand_name: "subway"` | `brand_name: ["subway"]` |
| Props in snake_case | `reviewCategory: ...` | `review_category: ...` |
| Booleans with prefix | `selected: true` | `is_selected: true` |

## Step 6 — Report

Summarize:
- Previous version → current version
- Interfaces added or updated in `index.ts`
- Methods added to the factory
- `APP_VERSION` updated (if applicable)
- Routes added to `usePageTracking.ts`
- Violations found and fixed
- **Breaking change warnings** — props whose type changed or became required; list affected files for the user to review manually
