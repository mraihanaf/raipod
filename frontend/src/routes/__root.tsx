import type { RouterContext } from '#/router'
import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'
import '#/styles.css'

export const Route = createRootRouteWithContext<RouterContext>()({
  component: Outlet,
})
