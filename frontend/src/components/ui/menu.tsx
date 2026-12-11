import { Menu as BaseMenu } from '@base-ui/react/menu'
import { CheckIcon } from '@phosphor-icons/react'
import type { ReactElement, ReactNode } from 'react'
import { cn } from '#/lib/cn'

/** Compound dropdown: <Menu trigger={<Button/>}><MenuItem/>…</Menu>. */
export function Menu({
  trigger,
  children,
  align = 'start',
}: {
  /** Rendered as the trigger element (a Button usually). */
  trigger: ReactElement
  children: ReactNode
  align?: 'start' | 'center' | 'end'
}) {
  return (
    <BaseMenu.Root>
      <BaseMenu.Trigger render={trigger} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner sideOffset={4} align={align} className="z-50">
          <BaseMenu.Popup className="min-w-44 rounded-lg border border-rd-border bg-rd-card p-1 text-rd-text shadow-lg outline-none">
            {children}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  )
}

const itemClasses =
  'flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none select-none data-[highlighted]:bg-rd-neutral-bg'

export function MenuItem({
  children,
  onClick,
  className,
}: {
  children: ReactNode
  onClick?: () => void
  className?: string
}) {
  return (
    <BaseMenu.Item onClick={onClick} className={cn(itemClasses, className)}>
      {children}
    </BaseMenu.Item>
  )
}

export function MenuCheckboxItem({
  children,
  checked,
  onCheckedChange,
}: {
  children: ReactNode
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <BaseMenu.CheckboxItem
      checked={checked}
      onCheckedChange={onCheckedChange}
      closeOnClick={false}
      className={itemClasses}
    >
      <span className="flex size-4 items-center justify-center rounded border border-rd-border">
        <BaseMenu.CheckboxItemIndicator>
          <CheckIcon size={12} weight="bold" aria-hidden />
        </BaseMenu.CheckboxItemIndicator>
      </span>
      {children}
    </BaseMenu.CheckboxItem>
  )
}

export function MenuSeparator() {
  return <div role="separator" className="my-1 h-px bg-rd-border" />
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return (
    <div className="px-2 py-1.5 text-xs font-medium text-rd-muted">
      {children}
    </div>
  )
}
