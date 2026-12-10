import { Select as BaseSelect } from '@base-ui/react/select'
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
}

export function Select<T extends string>({
  value,
  onValueChange,
  options,
  name,
  disabled,
  className,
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
        className={cn(
          'flex w-full items-center justify-between rounded-md px-3 py-2 text-sm text-slate-900 shadow-sm ring-1 ring-slate-300',
          'focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:outline-none data-[invalid]:ring-red-500',
          className,
        )}
      >
        <BaseSelect.Value />
        <BaseSelect.Icon aria-hidden>▾</BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner sideOffset={4} className="z-50">
          <BaseSelect.Popup className="min-w-[var(--anchor-width)] rounded-md bg-white py-1 shadow-lg ring-1 ring-slate-200">
            <BaseSelect.List>
              {options.map((o) => (
                <BaseSelect.Item
                  key={o.value}
                  value={o.value}
                  className="flex cursor-default items-center gap-2 px-3 py-1.5 text-sm data-[highlighted]:bg-indigo-50"
                >
                  <BaseSelect.ItemIndicator aria-hidden>
                    ✓
                  </BaseSelect.ItemIndicator>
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
