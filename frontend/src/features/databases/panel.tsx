import type { ReactNode } from 'react'

/** Uppercase muted label over a value (summary + instance details). */
export function LabeledValue({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-xs font-medium text-rd-muted uppercase">{label}</dt>
      <dd className="truncate text-sm font-medium text-rd-text">{children}</dd>
    </div>
  )
}
