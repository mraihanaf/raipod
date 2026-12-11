import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '#/test/render'
import { ConnectionDetails } from './connection-details'
import { ConfigurationSummary } from './create-database-form'
import { databases } from './data'
import { filterDatabases } from './database-list'

const [db] = databases

describe('ConnectionDetails', () => {
  it('masks the password until revealed', async () => {
    if (!db) throw new Error('demo data missing')
    const user = userEvent.setup()
    renderWithProviders(<ConnectionDetails db={db} />)

    expect(screen.queryByText(db.password)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Show password' }))
    expect(screen.getByText(db.password)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(screen.queryByText(db.password)).not.toBeInTheDocument()
  })

  it('copies a value and confirms with a toast', async () => {
    if (!db) throw new Error('demo data missing')
    const user = userEvent.setup()
    const writeText = vi
      .spyOn(navigator.clipboard, 'writeText')
      .mockResolvedValue(undefined)
    renderWithProviders(<ConnectionDetails db={db} />)

    await user.click(screen.getByRole('button', { name: 'Copy port' }))

    expect(writeText).toHaveBeenCalledWith(String(db.port))
    expect(
      await screen.findByText('Port copied to clipboard'),
    ).toBeInTheDocument()
  })
})

describe('ConfigurationSummary', () => {
  it('reflects the form values and storage cost', () => {
    renderWithProviders(
      <ConfigurationSummary
        submitting={false}
        values={{
          name: '',
          engine: 'mysql',
          region: 'singapore',
          instanceType: 'dedicated',
          storageGb: 5,
        }}
      />,
    )
    expect(screen.getByText('Not specified')).toBeInTheDocument()
    expect(screen.getByText('MySQL v8.0')).toBeInTheDocument()
    expect(screen.getByText('Dedicated')).toBeInTheDocument()
    expect(screen.getByTestId('total-cost')).toHaveTextContent(
      'Rp 25.000/month',
    )
  })
})

describe('filterDatabases', () => {
  it('filters by name, status and region', () => {
    const names = (search: Parameters<typeof filterDatabases>[1]) =>
      filterDatabases(databases, search).map((row) => row.name)

    expect(names({ q: 'redis', status: [], region: [] })).toEqual([
      'cache-redis',
      'session-store',
    ])
    expect(names({ q: '', status: ['Stopped'], region: [] })).toEqual([
      'staging-pg',
      'session-store',
    ])
    expect(names({ q: '', status: [], region: ['us-east-1'] })).toEqual([
      'prod-mysql',
    ])
  })
})
