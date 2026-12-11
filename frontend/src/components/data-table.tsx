import type { ReactNode } from 'react'
import { cn } from '#/lib/cn'

/**
 * Table chrome from the design. Wide tables scroll horizontally inside their
 * rounded frame instead of overflowing the page on small screens.
 */
export function DataTable({
  children,
  className,
  minWidth = 'min-w-[760px]',
}: {
  children: ReactNode
  className?: string
  /** Tailwind min-width class for the inner table. */
  minWidth?: string
}) {
  return (
    <div
      className={cn(
        'relative w-full overflow-x-auto rounded-xl border border-rd-border',
        className,
      )}
    >
      <table className={cn('w-full text-left text-sm', minWidth)}>
        {children}
      </table>
    </div>
  )
}

export function Th({
  children,
  className,
}: {
  children?: ReactNode
  className?: string
}) {
  return (
    <th
      scope="col"
      className={cn(
        'h-10 bg-rd-neutral-bg px-4 text-sm font-medium whitespace-nowrap text-rd-muted',
        className,
      )}
    >
      {children}
    </th>
  )
}

export function Td({
  children,
  className,
}: {
  children?: ReactNode
  className?: string
}) {
  return (
    <td
      className={cn(
        'h-14 border-t border-rd-border px-4 align-middle text-rd-text',
        className,
      )}
    >
      {children}
    </td>
  )
}

/** Two-line cell: main value + muted sub line. */
export function StackCell({ main, sub }: { main: ReactNode; sub: ReactNode }) {
  return (
    <div className="flex flex-col">
      <span className="text-sm text-rd-text">{main}</span>
      <span className="text-xs text-rd-muted">{sub}</span>
    </div>
  )
}
