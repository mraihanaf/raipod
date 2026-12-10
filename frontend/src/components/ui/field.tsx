import { Field as BaseField } from '@base-ui/react/field'
import type { ReactNode } from 'react'

export interface FieldProps {
  label: string
  /** The control: <Input />, <Select />, ... Base UI wires up id/aria automatically. */
  children: ReactNode
  /** Validation message. When set, the field is marked invalid and the message is announced. */
  error?: string | undefined
  description?: string
  name?: string
}

/** Label + control + error, accessible by default (label association, aria-invalid, aria-describedby). */
export function Field({
  label,
  children,
  error,
  description,
  name,
}: FieldProps) {
  const invalid = error !== undefined && error !== ''
  return (
    <BaseField.Root
      name={name}
      invalid={invalid}
      className="flex flex-col gap-1"
    >
      <BaseField.Label className="text-sm font-medium text-slate-900">
        {label}
      </BaseField.Label>
      {children}
      {description ? (
        <BaseField.Description className="text-xs text-slate-500">
          {description}
        </BaseField.Description>
      ) : null}
      <BaseField.Error
        match={invalid}
        className="text-sm text-red-600"
        role="alert"
      >
        {error}
      </BaseField.Error>
    </BaseField.Root>
  )
}
