import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '#/test/render'
import { containers } from './data'
import { DeployContainerForm } from './deploy-container-form'
import { containerListSearchSchema, filterContainers } from './schemas'

describe('filterContainers', () => {
  const base = containerListSearchSchema.parse({})

  it('matches the text filter against name and type', () => {
    expect(
      filterContainers(containers, { ...base, q: 'redis' }).map((c) => c.name),
    ).toEqual(['db-redis'])
    expect(
      filterContainers(containers, { ...base, q: 'ALPINE' }).map((c) => c.name),
    ).toEqual(['db-redis', 'worker-node', 'cache-memcached'])
  })

  it('combines status and plan filters', () => {
    const rows = filterContainers(containers, {
      ...base,
      status: ['active'],
      plan: ['Basic'],
    })
    expect(rows.map((c) => c.name)).toEqual([
      'web-server-01',
      'cache-memcached',
    ])
  })

  it('falls back to defaults for invalid search params', () => {
    expect(
      containerListSearchSchema.parse({ page: -3, pageSize: 7, status: 'x' }),
    ).toEqual({ q: '', status: [], plan: [], page: 1, pageSize: 10 })
  })
})

describe('DeployContainerForm', () => {
  it('updates the deployment summary live and submits valid values', async () => {
    const user = userEvent.setup()
    const onDeployed = vi.fn()
    renderWithProviders(<DeployContainerForm onDeployed={onDeployed} />)

    expect(screen.getByText('Not specified')).toBeInTheDocument()
    expect(screen.getByTestId('estimated-cost')).toHaveTextContent(
      'Rp 40.000/month',
    )

    await user.type(screen.getByLabelText('Container Name *'), 'my-web-app')
    await user.click(screen.getByRole('radio', { name: /Private Registry/ }))
    await user.click(screen.getByRole('button', { name: /Add Volume/ }))

    expect(screen.getByText('my-web-app')).toBeInTheDocument()
    expect(screen.getAllByText('Private Registry')).toHaveLength(2)
    expect(screen.getByText('1 volume')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Deploy Container/ }))
    await waitFor(() => expect(onDeployed).toHaveBeenCalledTimes(1))
    expect(onDeployed.mock.calls[0]?.[0]).toMatchObject({
      name: 'my-web-app',
      imageType: 'private',
      image: 'nginx',
    })
  })

  it('rejects invalid container names without submitting', async () => {
    const user = userEvent.setup()
    const onDeployed = vi.fn()
    renderWithProviders(<DeployContainerForm onDeployed={onDeployed} />)

    await user.type(screen.getByLabelText('Container Name *'), 'My App')
    await user.click(screen.getByRole('button', { name: /Deploy Container/ }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Only lowercase letters, numbers, and hyphens are allowed',
    )
    expect(onDeployed).not.toHaveBeenCalled()
  })
})
