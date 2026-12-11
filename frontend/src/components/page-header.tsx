import type { ReactNode } from 'react'
import { cn } from '#/lib/cn'

/** Page title + subtitle with actions; stacks on small screens. */
export function PageHeader({
  title,
  description,
  actions,
  leading,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  /** Back button etc., shown before the title. */
  leading?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        {leading}
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-2xl leading-tight font-semibold text-rd-text">
            {title}
          </h1>
          {description ? (
            <div className="text-sm text-rd-muted">{description}</div>
          ) : null}
        </div>
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  )
}
