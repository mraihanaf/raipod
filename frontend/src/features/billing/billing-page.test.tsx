import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '#/test/render'
import { BillingPage } from './billing-page'

describe('BillingPage', () => {
  it('shows credits and the transactions table', () => {
    renderWithProviders(
      <BillingPage tab="transactions" onTabChange={() => undefined} />,
    )
    expect(screen.getByText('IDR 9.000')).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: 'Amount' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Purchase VPS - test-aapanel')).toBeInTheDocument()
  })

  it('reports tab changes', async () => {
    const onTabChange = vi.fn()
    renderWithProviders(
      <BillingPage tab="transactions" onTabChange={onTabChange} />,
    )
    await userEvent.setup().click(screen.getByRole('tab', { name: 'Payments' }))
    expect(onTabChange).toHaveBeenCalledWith('payments')
  })

  it('shows a toast for demo actions', async () => {
    renderWithProviders(
      <BillingPage tab="transactions" onTabChange={() => undefined} />,
    )
    await userEvent.setup().click(screen.getByRole('button', { name: 'Topup' }))
    expect(
      await screen.findByText('Topup is not available yet'),
    ).toBeInTheDocument()
  })
})
