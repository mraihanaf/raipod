/** First human-readable message from TanStack Form's `field.state.meta.errors`. */
export function firstErrorMessage(
  errors: ReadonlyArray<unknown>,
): string | undefined {
  for (const error of errors) {
    if (typeof error === 'string' && error !== '') return error
    if (typeof error === 'object' && error !== null && 'message' in error) {
      const message: unknown = error.message
      if (typeof message === 'string' && message !== '') return message
    }
  }
  return undefined
}
