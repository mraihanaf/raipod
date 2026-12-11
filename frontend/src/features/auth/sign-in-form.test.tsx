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
import { SignInForm } from './sign-in-form'

function renderSignIn() {
  const rootRoute = createRootRoute({ component: Outlet })
  const routes = [
    createRoute({
      getParentRoute: () => rootRoute,
      path: '/sign-in',
      component: SignInForm,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: '/sign-up',
      component: () => null,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: '/dashboard',
      component: () => <p>Dashboard page</p>,
    }),
  ]
  const router = createRouter({
    routeTree: rootRoute.addChildren(routes),
    history: createMemoryHistory({ initialEntries: ['/sign-in'] }),
  })
  renderWithProviders(<RouterProvider router={router} />)
  return router
}

describe('SignInForm', () => {
  it('prefills the demo email and signs straight in', async () => {
    const router = renderSignIn()

    const email = await screen.findByLabelText('Email address')
    expect(email).toHaveValue('demo@raipod.com')

    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Send Verification Code' }))

    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/dashboard'),
    )
  })

  it('blocks an invalid email', async () => {
    const router = renderSignIn()
    const user = userEvent.setup()

    const email = await screen.findByLabelText('Email address')
    await user.clear(email)
    await user.type(email, 'not-an-email')
    await user.click(
      screen.getByRole('button', { name: 'Send Verification Code' }),
    )

    expect(
      await screen.findByText('Enter a valid email address'),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/sign-in')
  })
})
