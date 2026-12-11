import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '#/test/render'
import { VpsCreate } from './vps-create'

function renderCreate() {
  const rootRoute = createRootRoute({ component: Outlet })
  const routes = [
    createRoute({
      getParentRoute: () => rootRoute,
      path: '/vps/new',
      component: VpsCreate,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: '/vps',
      component: () => <p>VPS list</p>,
    }),
  ]
  const router = createRouter({
    routeTree: rootRoute.addChildren(routes),
    history: createMemoryHistory({ initialEntries: ['/vps/new'] }),
  })
  renderWithProviders(<RouterProvider router={router} />)
  return router
}

describe('VpsCreate', () => {
  it('updates the summary live and creates the VPS', async () => {
    const router = renderCreate()
    const user = userEvent.setup()

    expect(await screen.findByText('No plan selected')).toBeInTheDocument()
    expect(screen.getByTestId('vps-total')).toHaveTextContent('Rp 0/month')

    await user.type(screen.getByLabelText('Name'), 'web-01')
    expect(screen.getAllByText('web-01').length).toBeGreaterThan(0)

    await user.click(screen.getByRole('radio', { name: /Rp 125\.000/ }))
    expect(screen.getByTestId('vps-total')).toHaveTextContent(
      'Rp 125.000/month',
    )
    expect(screen.queryByText('No plan selected')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Create VPS' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/vps'))
  })

  it('requires a name and a plan', async () => {
    const router = renderCreate()
    const user = userEvent.setup()

    await user.click(await screen.findByRole('button', { name: 'Create VPS' }))

    expect(
      await screen.findByText('Name must be at least 3 characters'),
    ).toBeInTheDocument()
    expect(screen.getByText('Select a server plan')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/vps/new')
  })
})
