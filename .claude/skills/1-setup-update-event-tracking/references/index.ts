// @tracking-context-version 1.1.0

import { useEffect } from 'react'

declare global {
  interface Window {
    mixpanel?: {
      track: (event: string, properties?: Record<string, unknown>) => void
    }
  }
}

// ─── Types ───────────────────────────────────────────────────────────────────

type ShopContext = 'shop' | 'brand' | 'platform'
type EventSource = 'client' | 'server'

export interface TrackingConfig {
  tool_name: string
  app_version: string
  getShopContext: () => {
    shop_context: ShopContext
    shop: string | null
    brand_name: string[] | null
  }
}

// ─── Domain Props ─────────────────────────────────────────────────────────────

export interface ButtonClickProps {
  button: string
  action: string
  type?: string
  label?: string
}
export interface CardClickProps {
  card_type: string
  card_id?: string
  card_label?: string
}
export interface FilterApplyProps {
  filter_name: string
  filter_value?: Record<string, unknown>
  filter_type?: string
  is_selected?: boolean
}
export interface SearchDispatchProps {
  search_query: string
  search_results_count?: number
  search_category?: string
}
export interface ItemReviewProps {
  item_id: string
  item_timestamp: string
  review_category: 'approved' | 'rejected' | 'standard' | 'non-standard'
  classification_score?: number
  review_reason?: string
  preset_severity_level?: string
  user_review_severity_level?: string
  video_percentage?: number
}
export interface PropertyAddProps {
  property_type: string
  item_id: string
  property_value?: unknown
  property_source?: string
}
export interface MediaWatchProps {
  media_id: string
  watch_percentage: 25 | 50 | 75 | 100
  media_type?: string
  media_duration_seconds?: number
  media_title?: string
}
export interface PlayerControlProps {
  control_action: 'play' | 'pause' | 'seek' | 'speed' | 'volume' | 'fullscreen'
  media_id?: string
  playback_position_seconds?: number
}
export interface SettingsUpdateProps {
  setting_name: string
  setting_value: unknown
  previous_value?: unknown
}
export interface FormSubmitProps {
  form_name: string
  form_result: 'success' | 'error' | 'partial'
  form_fields_count?: number
  form_duration_seconds?: number
  error_message?: string
}
export interface ItemCreateProps {
  item_type: string
  item_id: string
}
export interface ExportGenerateProps {
  export_format: string
  export_type: string
  export_rows_count?: number
  export_filters_applied?: boolean
}

// ─── Factory ─────────────────────────────────────────────────────────────────

export function createVisioTracking(config: TrackingConfig) {
  function buildPlatformProps(
    toolSection: string,
    source: EventSource = 'client',
  ) {
    const ctx = config.getShopContext()
    return {
      tool_name: config.tool_name,
      event_source: source,
      app_version: config.app_version,
      tool_section: toolSection,
      shop_context: ctx.shop_context,
      shop: ctx.shop,
      brand_name: ctx.brand_name,
    }
  }

  function track(
    eventName: string,
    toolSection: string,
    domainProperties?: object,
    source: EventSource = 'client',
  ) {
    window.mixpanel?.track(eventName, {
      ...buildPlatformProps(toolSection, source),
      ...(domainProperties as Record<string, unknown>),
    })
  }

  return {
    track,
    trackButtonClick(toolSection: string, props: ButtonClickProps) {
      track('button_click', toolSection, props)
    },
    trackCardClick(toolSection: string, props: CardClickProps) {
      track('card_click', toolSection, props)
    },
    trackFilterApply(toolSection: string, props: FilterApplyProps) {
      track('filter_apply', toolSection, props)
    },
    trackSearchDispatch(toolSection: string, props: SearchDispatchProps) {
      track('search_dispatch', toolSection, props)
    },
    trackItemReview(toolSection: string, props: ItemReviewProps) {
      track('item_review', toolSection, props)
    },
    trackPropertyAdd(toolSection: string, props: PropertyAddProps) {
      track('property_add', toolSection, props)
    },
    trackMediaWatch(toolSection: string, props: MediaWatchProps) {
      track('media_watch', toolSection, props)
    },
    trackPlayerControl(toolSection: string, props: PlayerControlProps) {
      track('player_control', toolSection, props)
    },
    trackSettingsUpdate(toolSection: string, props: SettingsUpdateProps) {
      track('settings_update', toolSection, props)
    },
    trackFormSubmit(toolSection: string, props: FormSubmitProps) {
      track('form_submit', toolSection, props)
    },
    trackItemCreate(
      toolSection: string,
      props: ItemCreateProps,
      source: EventSource = 'client',
    ) {
      track('item_create', toolSection, props, source)
    },
    trackExportGenerate(
      toolSection: string,
      props: ExportGenerateProps,
      source: EventSource = 'client',
    ) {
      track('export_generate', toolSection, props, source)
    },
  }
}

export type VisioTracking = ReturnType<typeof createVisioTracking>

// ─── React Hook — usePageTracking ────────────────────────────────────────────
//
// Dispatches a `wc_page_view` CustomEvent on every route change. The Shell
// listens to this event and forwards it to Mixpanel as `page_view`. Use this
// instead of calling `window.mixpanel.track('page_view', ...)` directly so the
// Shell can coordinate Tool-level navigation with its own router events.
//
// Caller provides:
//   - pathname: the current path string (router-agnostic — pass it from
//     `useRouterState`, `useLocation`, or any other source);
//   - getSectionFromPath: maps the pathname to a snake_case tool_section.
//
// Example (TanStack Router):
//   const pathname = useRouterState({ select: (s) => s.location.pathname })
//   usePageTracking(pathname, (p) => {
//     if (p === '/') return 'home'
//     if (p.includes('/store/')) return 'store_profile'
//     return p.replace(/^\//, '') || 'home'
//   })

export function usePageTracking(
  pathname: string,
  getSectionFromPath: (path: string) => string,
) {
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('wc_page_view', {
        detail: {
          page_path: pathname,
          page_title: document.title,
          tool_section: getSectionFromPath(pathname),
        },
      }),
    )
  }, [pathname, getSectionFromPath])
}
