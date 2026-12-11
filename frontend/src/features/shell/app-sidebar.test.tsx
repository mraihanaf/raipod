import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { ThemeProvider } from '#/lib/theme'
import { renderWithProviders } from '#/test/render'
import { AppSidebar } from './app-sidebar'

function renderSidebar(collapsed: boolean) {
  const rootRoute = createRootRoute({
    component: () => <AppSidebar collapsed={collapsed} />,
  })
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  renderWithProviders(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  )
}

afterEach(() => {
  document.documentElement.className = ''
  localStorage.clear()
})

describe('AppSidebar', () => {
  it('toggles light and dark mode from the header button', async () => {
    document.documentElement.classList.add('dark')
    renderSidebar(false)
    const user = userEvent.setup()

    await user.click(
      await screen.findByRole('button', { name: 'Switch to light mode' }),
    )
    expect(document.documentElement).not.toHaveClass('dark')
    expect(localStorage.getItem('raipod-theme')).toBe('light')

    await user.click(
      screen.getByRole('button', { name: 'Switch to dark mode' }),
    )
    expect(document.documentElement).toHaveClass('dark')
  })

  it('keeps links accessible by name when collapsed to icons', async () => {
    renderSidebar(true)

    const nav = await screen.findByRole('navigation', { name: 'Main' })
    expect(nav).toHaveAttribute('data-collapsed')
    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'VPS' })).toBeInTheDocument()
  })

  it('starts with Containers open and Settings closed, and toggles groups', async () => {
    renderSidebar(false)
    const user = userEvent.setup()

    const containers = await screen.findByRole('button', { name: 'Containers' })
    const setting = screen.getByRole('button', { name: 'Settings' })
    expect(containers).toHaveAttribute('aria-expanded', 'true')
    expect(setting).toHaveAttribute('aria-expanded', 'false')

    await user.click(setting)
    expect(setting).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: 'Appearance' })).toBeInTheDocument()

    await user.click(containers)
    expect(containers).toHaveAttribute('aria-expanded', 'false')
  })
})
