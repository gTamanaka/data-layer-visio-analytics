import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import React, { useEffect, useSyncExternalStore } from 'react'
import ReactDOM from 'react-dom/client'
import { ApiUrlContext } from '#/api/api-url-context'
import { setBaseUrl, setTokenGetter } from '#/api/client'
import { queryClient } from '#/api/query'
import type { Locale } from '#/paraglide/runtime.js'
import {
  baseLocale,
  isLocale,
  overwriteGetLocale,
  overwriteSetLocale,
} from '#/paraglide/runtime.js'
import { PortalContainerContext } from '#/shared/ui/portal-container-context'
import { ThemeMountContext } from '#/shared/ui/theme-mount-context'
import { getRouter } from './router'
import styles from './styles.css?inline'

// ---------------------------------------------------------------------------
// i18n — reads/writes document.documentElement.lang (page-level, not WC-level)
// ---------------------------------------------------------------------------

function readHostLocale(): Locale {
  const lang = document.documentElement.lang
  return isLocale(lang) ? lang : baseLocale
}

overwriteGetLocale(readHostLocale)
overwriteSetLocale((newLocale: Locale) => {
  document.documentElement.lang = newLocale
})

function subscribeToHostLocale(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
  })
  return () => observer.disconnect()
}

function useHostLocale(): Locale {
  return useSyncExternalStore(
    subscribeToHostLocale,
    readHostLocale,
    readHostLocale,
  )
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}

// ---------------------------------------------------------------------------
// Error boundary
// ---------------------------------------------------------------------------

class ErrorBoundary extends React.Component<
  { children: React.ReactNode; mountPoint: HTMLElement },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[template-wc] React error:', error, info.componentStack)
  }
  render() {
    if (this.state.error) {
      this.props.mountPoint.style.cssText =
        'padding:1rem;font-family:monospace;color:red;white-space:pre-wrap'
      return (
        <div>
          <strong>template-wc error:</strong>
          <pre>{this.state.error.message}</pre>
          <pre>{this.state.error.stack}</pre>
        </div>
      )
    }
    return this.props.children
  }
}

// ---------------------------------------------------------------------------
// Inner React app — synchronously sets API client config before RouterProvider
// renders so route loaders get the correct base URL and token on first render.
// ---------------------------------------------------------------------------

interface InnerAppProps {
  router: ReturnType<typeof getRouter>
  apiUrl: string | null
  mountPoint: HTMLElement
  getToken: () => string | null
}

function InnerApp({ router, apiUrl, mountPoint, getToken }: InnerAppProps) {
  setTokenGetter(getToken)
  if (apiUrl !== null) setBaseUrl(apiUrl)

  const locale = useHostLocale()

  useEffect(() => {
    router.invalidate()
  }, [router])

  return (
    <ApiUrlContext.Provider value={apiUrl ?? ''}>
      <ThemeMountContext.Provider value={mountPoint}>
        <PortalContainerContext.Provider value={mountPoint}>
          <RouterProvider key={locale} router={router} context={{}} />
        </PortalContainerContext.Provider>
      </ThemeMountContext.Provider>
    </ApiUrlContext.Provider>
  )
}

// ---------------------------------------------------------------------------
// Browser URL sync
//
// The WC uses memory history so its internal navigation never touches the
// parent app's router. This bridge syncs in both directions:
//   • WC navigates → push to browser URL bar via History.prototype.pushState
//   • Browser back/forward → sync the memory router to the new URL
// ---------------------------------------------------------------------------

function syncRouterWithBrowser(
  router: ReturnType<typeof getRouter>,
  basepath: string,
): () => void {
  let lastBrowserPath = window.location.pathname + window.location.search

  const unsubscribeRouter = router.subscribe('onResolved', () => {
    const { pathname, searchStr } = router.state.location
    const fullPath =
      (basepath !== '/' ? basepath : '') + pathname + (searchStr ?? '')
    if (fullPath === lastBrowserPath) return
    lastBrowserPath = fullPath
    History.prototype.pushState.call(window.history, null, '', fullPath)
  })

  const onPopState = () => {
    const next = window.location.pathname + window.location.search
    const relative =
      basepath !== '/' && next.startsWith(basepath)
        ? next.slice(basepath.length) || '/'
        : next
    lastBrowserPath = next
    router.navigate({ to: relative, replace: true })
  }
  window.addEventListener('popstate', onPopState)

  return () => {
    unsubscribeRouter()
    window.removeEventListener('popstate', onPopState)
  }
}

// ---------------------------------------------------------------------------
// Web component
// ---------------------------------------------------------------------------

class TemplateWC extends HTMLElement {
  private mountPoint: HTMLElement | null = null
  private root: ReactDOM.Root | null = null
  private teardownRouting: (() => void) | null = null

  static get observedAttributes() {
    // auth-token / auth-storage-key: read via getToken closure — no remount needed on change
    return ['theme', 'basepath', 'api-url', 'auth-token', 'auth-storage-key']
  }

  // Shadow DOM is attached once here. startApp/stopApp handle the React tree
  // and routing lifecycle independently so they can be called multiple times
  // when observed attributes change.
  connectedCallback() {
    const shadow = this.attachShadow({ mode: 'open' })

    const styleEl = document.createElement('style')
    styleEl.textContent = styles
    shadow.prepend(styleEl)

    this.injectPropertyRules()

    const mountPoint = document.createElement('div')
    shadow.appendChild(mountPoint)
    this.mountPoint = mountPoint

    const theme = this.getAttribute('theme')
    if (theme === 'dark') mountPoint.classList.add('dark')

    this.startApp()
  }

  disconnectedCallback() {
    this.stopApp()
  }

  attributeChangedCallback(
    name: string,
    _old: string | null,
    value: string | null,
  ) {
    if (name === 'theme') {
      this.mountPoint?.classList.toggle('dark', value === 'dark')
    }
    if (name === 'basepath' || name === 'api-url') {
      if (this.root) {
        this.stopApp()
        this.startApp()
      }
    }
    // auth-token: getToken closure reads this.getAttribute() live — no remount needed
  }

  private startApp() {
    if (!this.mountPoint) return
    try {
      const basepath = this.getAttribute('basepath') || '/'
      const apiUrl = this.getAttribute('api-url')
      const router = getRouter(basepath)
      const getToken = () =>
        this.getAttribute('auth-token') ??
        localStorage.getItem(
          this.getAttribute('auth-storage-key') ?? 'tokenVisio',
        )

      this.teardownRouting = syncRouterWithBrowser(router, basepath)
      this.root = ReactDOM.createRoot(this.mountPoint)
      this.root.render(
        <ErrorBoundary mountPoint={this.mountPoint}>
          <QueryClientProvider client={queryClient}>
            <InnerApp
              router={router}
              apiUrl={apiUrl}
              mountPoint={this.mountPoint}
              getToken={getToken}
            />
          </QueryClientProvider>
        </ErrorBoundary>,
      )
    } catch (err) {
      console.error('[template-wc] startApp error:', err)
      if (this.shadowRoot) {
        this.shadowRoot.innerHTML = `<pre style="color:red;padding:1rem;font-family:monospace">${err}</pre>`
      }
    }
  }

  private stopApp() {
    this.teardownRouting?.()
    this.teardownRouting = null
    this.root?.unmount()
    this.root = null
  }

  // Extracts @property rules from compiled CSS and injects them into document.head.
  // Browsers ignore @property inside shadow DOM — border utilities break without this.
  private injectPropertyRules() {
    if (document.querySelector('[data-template-wc-properties]')) return
    const rules = styles.match(/@property\s+--[\w-]+\s*\{[^}]+\}/gs) ?? []
    if (!rules.length) return
    const style = document.createElement('style')
    style.setAttribute('data-template-wc-properties', '')
    style.textContent = rules.join('\n')
    document.head.appendChild(style)
  }
}

customElements.define('template-wc', TemplateWC)
