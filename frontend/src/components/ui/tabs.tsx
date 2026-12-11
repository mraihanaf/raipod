import { Tabs as BaseTabs } from '@base-ui/react/tabs'
import type { ReactNode } from 'react'
import { cn } from '#/lib/cn'

export interface TabsProps<T extends string> {
  value: T
  onValueChange: (value: T) => void
  children: ReactNode
  className?: string
}

/** Compound tabs: <Tabs><TabsList><Tab/></TabsList><TabsPanel/></Tabs>. */
export function Tabs<T extends string>({
  value,
  onValueChange,
  children,
  className,
}: TabsProps<T>) {
  return (
    <BaseTabs.Root
      value={value}
      onValueChange={(next) => onValueChange(next as T)}
      className={cn('flex flex-col gap-4', className)}
    >
      {children}
    </BaseTabs.Root>
  )
}

/** Segmented, full-width tab strip from the design (rounded track, filled active tab). */
export function TabsList({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <BaseTabs.List
      className={cn(
        'flex w-full gap-1 overflow-x-auto rounded-[10px] bg-rd-neutral-bg p-1',
        className,
      )}
    >
      {children}
    </BaseTabs.List>
  )
}

export function Tab({
  value,
  children,
  className,
}: {
  value: string
  children: ReactNode
  className?: string
}) {
  return (
    <BaseTabs.Tab
      value={value}
      className={cn(
        'flex h-8 min-w-fit flex-1 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium whitespace-nowrap text-rd-muted transition-colors',
        'hover:text-rd-text focus-visible:outline-2 focus-visible:outline-rd-accent border border-transparent data-[active]:border-rd-border data-[active]:bg-rd-card data-[active]:text-rd-text',
        className,
      )}
    >
      {children}
    </BaseTabs.Tab>
  )
}

export function TabsPanel({
  value,
  children,
  className,
}: {
  value: string
  children: ReactNode
  className?: string
}) {
  return (
    <BaseTabs.Panel value={value} className={className}>
      {children}
    </BaseTabs.Panel>
  )
}
