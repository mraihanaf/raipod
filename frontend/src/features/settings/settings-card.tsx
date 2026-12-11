import type { ReactNode } from 'react'
import { Button } from '#/components/ui'

/** Right-aligned submit; full width on mobile. */
export function SaveButton({
  children,
  disabled,
}: {
  children: ReactNode
  disabled: boolean
}) {
  return (
    <div className="flex justify-end">
      <Button type="submit" disabled={disabled} className="w-full sm:w-auto">
        {children}
      </Button>
    </div>
  )
}

/** Label + hint pair for a control group that is not a single `Field`. */
export function GroupHeading({
  label,
  hint,
}: {
  label: string
  hint?: string
}) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm font-medium">{label}</p>
      {hint ? <p className="text-xs text-rd-muted">{hint}</p> : null}
    </div>
  )
}

/** `<form>` that hands submission to TanStack Form. */
export function SettingsForm({
  onSubmit,
  children,
  className,
}: {
  onSubmit: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <form
      noValidate
      className={className ?? 'flex flex-col gap-4'}
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        onSubmit()
      }}
    >
      {children}
    </form>
  )
}
