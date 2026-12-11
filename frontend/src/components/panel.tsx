import type { ReactNode } from 'react'
import { cn } from '#/lib/cn'

/**
 * The design's card surface: 16px radius, 24px padding (16px on mobile),
 * 16px rhythm. Pass `title` for the standard header, or compose
 * `<PanelHeader>` yourself when the header needs a custom position.
 */
export function Panel({
  title,
  description,
  action,
  children,
  className,
}: {
  title?: string
  description?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-2xl border border-rd-border bg-rd-card p-4 text-rd-text sm:p-6',
        className,
      )}
    >
      {title === undefined ? null : (
        <PanelHeader title={title} description={description} action={action} />
      )}
      {children}
    </section>
  )
}

export function PanelHeader({
  title,
  description,
  action,
}: {
  title: string
  description?: ReactNode
  action?: ReactNode
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="text-base font-semibold text-rd-text">{title}</h2>
        {description ? (
          <p className="text-sm text-rd-muted">{description}</p>
        ) : null}
      </div>
      {action}
    </header>
  )
}
