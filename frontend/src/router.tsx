import type { QueryClient } from '@tanstack/react-query'
import { createRouter } from '@tanstack/react-router'
import type { LinkProps } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

export interface RouterContext {
  queryClient: QueryClient
}

/** One breadcrumb segment shown in the app topbar. */
export interface Crumb {
  label: string
  to?: NonNullable<LinkProps['to']>
}

export function createAppRouter(queryClient: QueryClient) {
  return createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: 'intent',
    // Query owns caching; the router should always ask it (prefetchQuery skips fresh data).
    defaultPreloadStaleTime: 0,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>
  }
  interface StaticDataRouteOption {
    /** Breadcrumb trail for the topbar; the deepest route that sets it wins. */
    crumbs?: ReadonlyArray<Crumb>
  }
}
