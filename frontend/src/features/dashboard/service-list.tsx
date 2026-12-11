import { CircleNotchIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { StatusDot } from '#/components/status-badge'
import { cn } from '#/lib/cn'
import type { ServiceRow } from './data'

/** Rounded panel used by every dashboard card (16px radius, 20px padding). */
export function DashboardCard({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-2xl border border-rd-border bg-rd-card p-5',
        className,
      )}
    >
      <header className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-base font-semibold text-rd-text">{title}</h2>
          {description ? (
            <p className="text-xs text-rd-muted">{description}</p>
          ) : null}
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}

/** Name + meta rows with a status dot, separated by dividers. */
export function ServiceList({ rows }: { rows: ReadonlyArray<ServiceRow> }) {
  return (
    <ul className="flex flex-col divide-y divide-rd-border">
      {rows.map((row) => (
        <li
          key={`${row.name}-${row.meta}`}
          className="flex min-h-11 items-center gap-3 py-1"
        >
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium text-rd-text">
              {row.name}
            </span>
            <span className="truncate text-xs text-rd-muted">{row.meta}</span>
          </div>
          <span className="flex shrink-0 items-center gap-2">
            <StatusDot
              tone={row.tone}
              label={row.status}
              className="font-normal"
            />
            {row.pending ? (
              <CircleNotchIcon
                size={12}
                aria-hidden
                className="animate-spin text-rd-muted"
              />
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  )
}
