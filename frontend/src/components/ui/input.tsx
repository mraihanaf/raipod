import { Input as BaseInput } from '@base-ui/react/input'
import type { ComponentProps } from 'react'
import { cn } from '#/lib/cn'

export type InputProps = Omit<ComponentProps<typeof BaseInput>, 'className'> & {
  className?: string
}

export function Input({ className, ...props }: InputProps) {
  return (
    <BaseInput
      className={cn(
        'block w-full rounded-md border-0 px-3 py-2 text-sm text-slate-900 shadow-sm ring-1 ring-slate-300',
        'placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-600 focus:outline-none',
        'data-[invalid]:ring-red-500',
        className,
      )}
      {...props}
    />
  )
}
