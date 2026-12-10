import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '#/api/client'
import { renderWithProviders } from '#/test/render'
import { UserForm } from './user-form'

const fetchMock = vi.fn<typeof fetch>()

function json(
  status: number,
  body: unknown,
  contentType = 'application/json',
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': contentType },
  })
}

const createdUser = {
  id: 1,
  email: 'ada@example.com',
  name: 'Ada',
  role: 'member',
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
}

async function fillAndSubmit(email: string, name: string) {
  const user = userEvent.setup()
  if (email) await user.type(screen.getByLabelText('Email'), email)
  if (name) await user.type(screen.getByLabelText('Name'), name)
  await user.click(screen.getByRole('button', { name: 'Create user' }))
}

beforeEach(() => {
  fetchMock.mockReset()
  apiClient.setConfig({ baseUrl: 'http://api.test', fetch: fetchMock })
})

describe('UserForm', () => {
  it('validates on the client using the generated schema and does not call the API', async () => {
    renderWithProviders(<UserForm onCreated={vi.fn()} />)

    await fillAndSubmit('not-an-email', '')

    expect(await screen.findAllByRole('alert')).not.toHaveLength(0)
    expect(screen.getByLabelText('Email')).toBeInvalid()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('submits valid input and reports the created user', async () => {
    fetchMock.mockResolvedValue(json(201, createdUser))
    const onCreated = vi.fn()
    renderWithProviders(<UserForm onCreated={onCreated} />)

    await fillAndSubmit('ada@example.com', 'Ada')

    await waitFor(() => expect(onCreated).toHaveBeenCalledWith(createdUser))
    const request = fetchMock.mock.calls[0]?.[0]
    expect(request).toBeInstanceOf(Request)
    expect(await (request as Request).json()).toEqual({
      email: 'ada@example.com',
      name: 'Ada',
      role: 'member',
    })
  })

  it('maps a 422 problem+json response onto the matching field', async () => {
    fetchMock.mockResolvedValue(
      json(
        422,
        {
          title: 'Unprocessable Entity',
          status: 422,
          detail: 'validation failed',
          errors: [
            {
              location: 'body.email',
              message: 'server says this email is not allowed',
            },
          ],
        },
        'application/problem+json',
      ),
    )
    const onCreated = vi.fn()
    renderWithProviders(<UserForm onCreated={onCreated} />)

    await fillAndSubmit('ada@example.com', 'Ada')

    expect(
      await screen.findByText('server says this email is not allowed'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInvalid()
    expect(onCreated).not.toHaveBeenCalled()
  })

  it('shows a form-level message for a 409 conflict', async () => {
    fetchMock.mockResolvedValue(
      json(
        409,
        { title: 'Conflict', status: 409, detail: 'email already registered' },
        'application/problem+json',
      ),
    )
    renderWithProviders(<UserForm onCreated={vi.fn()} />)

    await fillAndSubmit('ada@example.com', 'Ada')

    expect(
      await screen.findByText('email already registered'),
    ).toBeInTheDocument()
  })
})
