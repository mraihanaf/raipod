import { Switch as BaseSwitch } from '@base-ui/react/switch'
import type { ComponentProps } from 'react'
import { cn } from '#/lib/cn'

export type SwitchProps = Omit<
  ComponentProps<typeof BaseSwitch.Root>,
  'className'
> & { className?: string }

/** 36×20 toggle from the design: filled track when on, muted when off. */
export function Switch({ className, ...props }: SwitchProps) {
  return (
    <BaseSwitch.Root
      className={cn(
        'inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-rd-border p-0.5 transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rd-accent data-[checked]:bg-rd-text data-[disabled]:opacity-50',
        className,
      )}
      {...props}
    >
      <BaseSwitch.Thumb className="size-4 rounded-full bg-rd-muted transition-transform data-[checked]:translate-x-4 data-[checked]:bg-rd-bg" />
    </BaseSwitch.Root>
  )
}
