import type { z } from 'zod'
import { zErrorModel } from '#/api/gen/zod.gen'

export interface FormErrors {
  /** Message for the form as a whole (non-field problems), if any. */
  form?: string
  /** Field name (as used by TanStack Form, e.g. `email`) -> message. */
  fields: Record<string, string>
}

type Problem = z.infer<typeof zErrorModel>

const BODY_PREFIX = 'body.'

/**
 * Parse a thrown value as a Huma problem+json body. The generated schema has only optional
 * fields (so any object, even an Error, would parse); require at least one problem field.
 */
function parseProblem(error: unknown): Problem | undefined {
  const parsed = zErrorModel.safeParse(error)
  if (!parsed.success) return undefined
  const p = parsed.data
  const isProblem =
    p.status !== undefined ||
    p.title !== undefined ||
    p.detail !== undefined ||
    p.errors != null
  return isProblem ? p : undefined
}

/**
 * Huma reports locations like `body.email` or `body.address.street`. Strip the `body.`
 * prefix so they match TanStack Form field names. Non-body locations (path/query/header)
 * have no field to attach to and return undefined.
 */
export function locationToFieldName(
  location: string | undefined,
): string | undefined {
  if (!location?.startsWith(BODY_PREFIX)) return undefined
  const name = location.slice(BODY_PREFIX.length)
  return name === '' ? undefined : name
}

/**
 * Convert a problem+json error (as thrown by the generated client) into TanStack Form
 * errors. Unknown shapes (network failures, non-problem bodies) become a form-level message.
 */
export function toFormErrors(error: unknown): FormErrors {
  const problem = parseProblem(error)
  if (problem === undefined) {
    const message =
      error instanceof Error
        ? error.message
        : 'Something went wrong. Please try again.'
    return { form: message, fields: {} }
  }

  const fields: Record<string, string> = {}
  const unattached: string[] = []

  for (const detail of problem.errors ?? []) {
    const message = detail.message ?? 'Invalid value'
    const name = locationToFieldName(detail.location)
    if (name === undefined) {
      unattached.push(message)
    } else if (!(name in fields)) {
      fields[name] = message
    }
  }

  const form = problem.detail ?? problem.title
  if (Object.keys(fields).length > 0) {
    return unattached.length > 0
      ? { form: unattached.join('; '), fields }
      : { fields }
  }
  return {
    form:
      unattached.length > 0
        ? unattached.join('; ')
        : (form ?? 'Request failed'),
    fields,
  }
}

/** HTTP status of a problem+json error thrown by the generated client, if it is one. */
export function problemStatus(error: unknown): number | undefined {
  return parseProblem(error)?.status
}

/** A message suitable for showing to a user for any query/mutation error. */
export function errorMessage(error: unknown): string {
  const parsed = zErrorModel.safeParse(error)
  if (parsed.success)
    return parsed.data.detail ?? parsed.data.title ?? 'Request failed'
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.'
}
