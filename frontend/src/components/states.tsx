import type { ReactNode } from 'react'
import { Button } from '#/components/ui'

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <p role="status" className="py-8 text-center text-sm text-rd-muted">
      {label}
    </p>
  )
}

export function EmptyState({
  title,
  children,
}: {
  title: string
  children?: ReactNode
}) {
  return (
    <div className="rounded-xl border border-dashed border-rd-border px-4 py-10 text-center">
      <p className="text-sm font-medium text-rd-text">{title}</p>
      {children ? (
        <div className="mt-2 text-sm text-rd-muted">{children}</div>
      ) : null}
    </div>
  )
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry?: () => void
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-rd-err/40 bg-rd-err-bg p-4 text-sm text-rd-err"
    >
      <p>{message}</p>
      {onRetry ? (
        <Button variant="outline" className="mt-3" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  )
}
