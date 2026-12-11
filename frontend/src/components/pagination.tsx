import {
  CaretDoubleLeftIcon,
  CaretDoubleRightIcon,
  CaretLeftIcon,
  CaretRightIcon,
} from '@phosphor-icons/react'
import { Button, Select } from '#/components/ui'
import { cn } from '#/lib/cn'

const pageSizes = [
  { value: '10', label: '10' },
  { value: '20', label: '20' },
  { value: '50', label: '50' },
] as const

export type PageSize = (typeof pageSizes)[number]['value']

/** Footer pager from the design: rows-per-page select + first/prev/page/next/last. */
export function Pagination({
  page,
  pageCount,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: {
  page: number
  pageCount: number
  pageSize: PageSize
  onPageChange: (page: number) => void
  onPageSizeChange: (size: PageSize) => void
}) {
  const last = Math.max(pageCount, 1)
  const nav = [
    {
      label: 'First page',
      icon: CaretDoubleLeftIcon,
      to: 1,
      disabled: page <= 1,
    },
    {
      label: 'Previous page',
      icon: CaretLeftIcon,
      to: page - 1,
      disabled: page <= 1,
    },
  ]
  const navEnd = [
    {
      label: 'Next page',
      icon: CaretRightIcon,
      to: page + 1,
      disabled: page >= last,
    },
    {
      label: 'Last page',
      icon: CaretDoubleRightIcon,
      to: last,
      disabled: page >= last,
    },
  ]
  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-center gap-2">
        <Select
          aria-label="Rows per page"
          value={pageSize}
          onValueChange={onPageSizeChange}
          options={pageSizes}
          className="h-8 w-16 bg-transparent px-2.5"
        />
        <span className="text-sm text-rd-muted">Rows per page</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="mr-1 text-sm text-rd-muted">
          Page {page} of {last}
        </span>
        {nav.map(({ label, icon: Icon, to, disabled }) => (
          <Button
            key={label}
            variant="outline"
            size="icon-sm"
            aria-label={label}
            disabled={disabled}
            onClick={() => onPageChange(to)}
            className={cn(label === 'First page' && 'hidden sm:inline-flex')}
          >
            <Icon size={14} aria-hidden />
          </Button>
        ))}
        <span
          aria-current="page"
          className="inline-flex size-8 items-center justify-center rounded-lg bg-rd-text text-sm font-medium text-rd-bg"
        >
          {page}
        </span>
        {navEnd.map(({ label, icon: Icon, to, disabled }) => (
          <Button
            key={label}
            variant="outline"
            size="icon-sm"
            aria-label={label}
            disabled={disabled}
            onClick={() => onPageChange(to)}
            className={cn(label === 'Last page' && 'hidden sm:inline-flex')}
          >
            <Icon size={14} aria-hidden />
          </Button>
        ))}
      </div>
    </nav>
  )
}
