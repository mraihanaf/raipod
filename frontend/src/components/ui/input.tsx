import { Input as BaseInput } from '@base-ui/react/input'
import type { ComponentProps } from 'react'
import { cn } from '#/lib/cn'

export type InputProps = Omit<ComponentProps<typeof BaseInput>, 'className'> & {
  className?: string
}

export const inputClasses =
  'block h-9 w-full rounded-lg border border-rd-border bg-transparent px-3 text-sm text-rd-text placeholder:text-rd-muted focus:border-rd-muted focus:outline-none data-[invalid]:border-rd-err disabled:opacity-60'

export function Input({ className, ...props }: InputProps) {
  return <BaseInput className={cn(inputClasses, className)} {...props} />
}
