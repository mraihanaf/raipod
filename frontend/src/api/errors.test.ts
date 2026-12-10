import { describe, expect, it } from 'vitest'
import { locationToFieldName, toFormErrors } from '#/api/errors'

describe('locationToFieldName', () => {
  it.each([
    ['body.email', 'email'],
    ['body.address.street', 'address.street'],
    ['query.limit', undefined],
    ['body.', undefined],
    [undefined, undefined],
  ])('%s -> %s', (input, expected) => {
    expect(locationToFieldName(input)).toBe(expected)
  })
})

describe('toFormErrors', () => {
  it('maps 422 validation errors to fields', () => {
    const problem = {
      title: 'Unprocessable Entity',
      status: 422,
      detail: 'validation failed',
      errors: [
        {
          location: 'body.email',
          message: 'expected string to be RFC 5322 email',
          value: 'x',
        },
        { location: 'body.name', message: 'expected length >= 1' },
      ],
    }
    expect(toFormErrors(problem)).toEqual({
      fields: {
        email: 'expected string to be RFC 5322 email',
        name: 'expected length >= 1',
      },
    })
  })

  it('keeps the first message per field', () => {
    const problem = {
      errors: [
        { location: 'body.email', message: 'first' },
        { location: 'body.email', message: 'second' },
      ],
    }
    expect(toFormErrors(problem).fields).toEqual({ email: 'first' })
  })

  it('reports non-body locations at form level alongside field errors', () => {
    const problem = {
      errors: [
        { location: 'body.name', message: 'too short' },
        { location: 'query.limit', message: 'too big' },
      ],
    }
    expect(toFormErrors(problem)).toEqual({
      form: 'too big',
      fields: { name: 'too short' },
    })
  })

  it('uses detail for a 409 without field errors', () => {
    const problem = {
      title: 'Conflict',
      status: 409,
      detail: 'email already registered',
    }
    expect(toFormErrors(problem)).toEqual({
      form: 'email already registered',
      fields: {},
    })
  })

  it('handles Error instances and unknown values', () => {
    expect(toFormErrors(new Error('Failed to fetch'))).toEqual({
      form: 'Failed to fetch',
      fields: {},
    })
    expect(toFormErrors(undefined).form).toBeTruthy()
  })
})
