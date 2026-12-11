import { Radio } from '@base-ui/react/radio'
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group'
import type { ReactNode } from 'react'
import { cn } from '#/lib/cn'

export interface RadioGroupProps<T extends string> {
  value: T
  onValueChange: (value: T) => void
  children: ReactNode
  className?: string
  'aria-label'?: string
  name?: string
}

export function RadioGroup<T extends string>({
  value,
  onValueChange,
  children,
  className,
  'aria-label': ariaLabel,
  name,
}: RadioGroupProps<T>) {
  return (
    <BaseRadioGroup
      value={value}
      name={name}
      aria-label={ariaLabel}
      onValueChange={onValueChange}
      className={cn('flex flex-col gap-3', className)}
    >
      {children}
    </BaseRadioGroup>
  )
}

/** A dot + label radio option. */
export function RadioItem({
  value,
  children,
  className,
}: {
  value: string
  children: ReactNode
  className?: string
}) {
  return (
    <label
      className={cn(
        'flex cursor-pointer items-center gap-3 text-sm text-rd-text',
        className,
      )}
    >
      <Radio.Root
        value={value}
        className="flex size-4 shrink-0 items-center justify-center rounded-full border border-rd-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rd-accent data-[checked]:border-rd-text"
      >
        <Radio.Indicator className="size-2 rounded-full bg-rd-text" />
      </Radio.Root>
      {children}
    </label>
  )
}

/** A bordered selectable card (region, image type, plan...). Content is free-form. */
export function RadioCard({
  value,
  children,
  className,
}: {
  value: string
  children: ReactNode
  className?: string
}) {
  return (
    <Radio.Root
      value={value}
      nativeButton
      render={<button type="button" />}
      className={cn(
        'flex w-full items-center gap-3 rounded-lg border border-rd-border px-4 py-3 text-left text-sm text-rd-text transition-colors',
        'hover:bg-rd-neutral-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rd-accent',
        'data-[checked]:border-rd-text data-[checked]:bg-rd-neutral-bg',
        className,
      )}
    >
      {children}
    </Radio.Root>
  )
}
