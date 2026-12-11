import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '#/test/render'
import { DnsRecords } from './dns-records'
import { filterDomains } from './domain-list'
import { domains } from './data'

describe('DnsRecords', () => {
  it('adds a record to the table', async () => {
    renderWithProviders(<DnsRecords domain="superumo.id" />)
    const user = userEvent.setup()

    expect(
      screen.getByText('7 records configured for superumo.id'),
    ).toBeInTheDocument()

    const name = screen.getByLabelText('Name')
    await user.clear(name)
    await user.type(name, 'api')
    await user.type(screen.getByLabelText('Value'), '10.0.0.5')
    await user.click(screen.getByRole('button', { name: 'Add' }))

    expect(
      await screen.findByText('8 records configured for superumo.id'),
    ).toBeInTheDocument()
    const table = screen.getByRole('table')
    expect(within(table).getByText('10.0.0.5')).toBeInTheDocument()
  })

  it('requires a value', async () => {
    renderWithProviders(<DnsRecords domain="superumo.id" />)
    await userEvent.setup().click(screen.getByRole('button', { name: 'Add' }))
    expect(await screen.findByText('Value is required')).toBeInTheDocument()
  })

  it('deletes a record', async () => {
    renderWithProviders(<DnsRecords domain="superumo.id" />)
    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Delete MX @ record' }))
    expect(
      await screen.findByText('6 records configured for superumo.id'),
    ).toBeInTheDocument()
  })
})

describe('filterDomains', () => {
  it('filters by name and status', () => {
    expect(filterDomains(domains, 'APP', []).map((d) => d.name)).toEqual([
      'cool-app.net',
      'awesomeapp.io',
    ])
    expect(filterDomains(domains, '', ['expired']).map((d) => d.name)).toEqual([
      'myproject.com',
      'testwebsite.org',
    ])
  })
})
