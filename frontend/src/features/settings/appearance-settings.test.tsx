import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { ThemeProvider } from '#/lib/theme'
import { renderWithProviders } from '#/test/render'
import { AppearanceSettings } from './appearance-settings'
import { DisplaySettings } from './display-settings'

describe('AppearanceSettings', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark')
  })

  it('switches the app theme only when preferences are updated', async () => {
    document.documentElement.classList.add('dark')
    renderWithProviders(
      <ThemeProvider>
        <AppearanceSettings />
      </ThemeProvider>,
    )
    const user = userEvent.setup()

    const light = screen.getByRole('radio', { name: 'Light' })
    expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked()

    await user.click(light)
    expect(light).toBeChecked()
    expect(document.documentElement).toHaveClass('dark')

    await user.click(screen.getByRole('button', { name: 'Update preferences' }))

    await waitFor(() =>
      expect(document.documentElement).not.toHaveClass('dark'),
    )
    expect(await screen.findByText('Preferences updated')).toBeInTheDocument()
  })
})

describe('DisplaySettings', () => {
  it('requires at least one sidebar item', async () => {
    renderWithProviders(<DisplaySettings />)
    const user = userEvent.setup()

    await user.click(screen.getByRole('checkbox', { name: 'Recents' }))
    await user.click(screen.getByRole('checkbox', { name: 'Home' }))
    await user.click(screen.getByRole('button', { name: 'Update display' }))

    expect(
      await screen.findByText('You have to select at least one item.'),
    ).toBeInTheDocument()
  })
})
