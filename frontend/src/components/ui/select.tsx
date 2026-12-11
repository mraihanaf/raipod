import { Select as BaseSelect } from '@base-ui/react/select'
import { CaretDownIcon, CheckIcon } from '@phosphor-icons/react'
import { cn } from '#/lib/cn'

export interface SelectOption<T extends string> {
  value: T
  label: string
}

export interface SelectProps<T extends string> {
  value: T
  onValueChange: (value: T) => void
  options: ReadonlyArray<SelectOption<T>>
  name?: string
  disabled?: boolean
  className?: string
  'aria-label'?: string
}

export function Select<T extends string>({
  value,
  onValueChange,
  options,
  name,
  disabled,
  className,
  'aria-label': ariaLabel,
}: SelectProps<T>) {
  return (
    <BaseSelect.Root
      name={name}
      disabled={disabled}
      value={value}
      items={options.map((o) => ({ value: o.value, label: o.label }))}
      onValueChange={(next) => {
        if (next !== null) onValueChange(next)
      }}
    >
      <BaseSelect.Trigger
        aria-label={ariaLabel}
        className={cn(
          'flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-rd-border bg-transparent px-3 text-sm text-rd-text',
          'focus-visible:border-rd-muted focus-visible:outline-none data-[invalid]:border-rd-err',
          className,
        )}
      >
        <BaseSelect.Value />
        <BaseSelect.Icon className="text-rd-muted">
          <CaretDownIcon size={14} aria-hidden />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner sideOffset={4} className="z-50">
          <BaseSelect.Popup className="min-w-[var(--anchor-width)] rounded-lg border border-rd-border bg-rd-card p-1 text-rd-text shadow-lg">
            <BaseSelect.List>
              {options.map((o) => (
                <BaseSelect.Item
                  key={o.value}
                  value={o.value}
                  className="flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none data-[highlighted]:bg-rd-neutral-bg"
                >
                  <span className="flex w-4 justify-center">
                    <BaseSelect.ItemIndicator>
                      <CheckIcon size={14} aria-hidden />
                    </BaseSelect.ItemIndicator>
                  </span>
                  <BaseSelect.ItemText>{o.label}</BaseSelect.ItemText>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  )
}
