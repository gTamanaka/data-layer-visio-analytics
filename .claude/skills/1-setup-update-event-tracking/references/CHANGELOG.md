# Tracking Context Changelog

## [1.1.0] — 2026-05-20

### Added
- `usePageTracking` React hook exported from `index.ts`. Router-agnostic — takes `pathname` and `getSectionFromPath` as parameters and dispatches `CustomEvent('wc_page_view')` on every route change.
- New runtime dependency on `react` (uses `useEffect`). Any consuming Tool already has React as a peer dependency.

### Notes
- Update flow consequence: projects on 1.0.0 running `/tracking update` will now receive the `usePageTracking` export when their `index.ts` is synced. The setup flow's Step 5 (which currently creates a separate `usePageTracking.ts` file) may be simplified to a thin wrapper or removed in a future release — pending decision.

---

## [1.0.0] — 2026-05-19

### Initial release
- Events sent directly via `window.mixpanel?.track()`
- `page_view` exclusively via `CustomEvent('wc_page_view')` on `window` — Shell listens and forwards to Mixpanel
- Global `Window.mixpanel` type declaration included in `index.ts`

### Tool-owned events
`button_click`, `card_click`, `filter_apply`, `search_dispatch`, `item_review`,
`property_add`, `media_watch`, `player_control`, `settings_update`, `form_submit`,
`item_create`, `export_generate`

### Shell-only events (do not implement in Tool)
`link_click`, `notification_send`, `notification_click`, `identify`
