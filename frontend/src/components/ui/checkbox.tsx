import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox'
import { CheckIcon } from '@phosphor-icons/react'
import type { ComponentProps } from 'react'
import { cn } from '#/lib/cn'

export type CheckboxProps = Omit<
  ComponentProps<typeof BaseCheckbox.Root>,
  'className'
> & { className?: string }

export function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <BaseCheckbox.Root
      className={cn(
        'flex size-4 shrink-0 items-center justify-center rounded border border-rd-muted text-rd-bg',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rd-accent data-[checked]:border-rd-text data-[checked]:bg-rd-text',
        className,
      )}
      {...props}
    >
      <BaseCheckbox.Indicator>
        <CheckIcon size={12} weight="bold" aria-hidden />
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  )
}
