import {
  createMemoryHistory,
  createRouter as createTanStackRouter,
} from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

function resolveInitialEntry(basepath: string): string {
  if (typeof window === 'undefined') return '/'
  const { pathname, search } = window.location
  const stripped =
    basepath !== '/' && pathname.startsWith(basepath)
      ? pathname.slice(basepath.length) || '/'
      : pathname
  return stripped + search
}

export function getRouter(basepath = '/') {
  return createTanStackRouter({
    routeTree,
    history: createMemoryHistory({
      initialEntries: [resolveInitialEntry(basepath)],
    }),
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    context: {},
  })
}
