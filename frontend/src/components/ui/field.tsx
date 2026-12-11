import { Field as BaseField } from '@base-ui/react/field'
import type { ReactNode } from 'react'
import { cn } from '#/lib/cn'

export interface FieldProps {
  label: string
  /** The control: <Input />, <Select />, ... Base UI wires up id/aria automatically. */
  children: ReactNode
  /** Validation message. When set, the field is marked invalid and the message is announced. */
  error?: string | undefined
  description?: string
  name?: string
  className?: string
}

/** Label + control + error, accessible by default (label association, aria-invalid, aria-describedby). */
export function Field({
  label,
  children,
  error,
  description,
  name,
  className,
}: FieldProps) {
  const invalid = error !== undefined && error !== ''
  return (
    <BaseField.Root
      name={name}
      invalid={invalid}
      className={cn('flex flex-col gap-2', className)}
    >
      <BaseField.Label className="text-sm font-medium text-rd-text">
        {label}
      </BaseField.Label>
      {children}
      {description ? (
        <BaseField.Description className="text-xs text-rd-muted">
          {description}
        </BaseField.Description>
      ) : null}
      <BaseField.Error
        match={invalid}
        className="text-sm text-rd-err"
        role="alert"
      >
        {error}
      </BaseField.Error>
    </BaseField.Root>
  )
}
