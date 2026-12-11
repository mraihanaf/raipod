import {
  CircleNotchIcon,
  MagnifyingGlassIcon,
  PlusCircleIcon,
  PlusIcon,
  SlidersHorizontalIcon,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { DataTable, StackCell, Td, Th } from '#/components/data-table'
import { PageHeader } from '#/components/page-header'
import { Pagination } from '#/components/pagination'
import type { PageSize } from '#/components/pagination'
import { EmptyState } from '#/components/states'
import { StatusDot } from '#/components/status-badge'
import {
  Button,
  Input,
  Menu,
  MenuCheckboxItem,
  MenuLabel,
  MenuSeparator,
  Switch,
  buttonClasses,
  useToast,
} from '#/components/ui'
import {
  containerPlans,
  containerStatuses,
  containers,
  formatRupiah,
  statusMeta,
} from './data'
import { filterContainers } from './schemas'
import type { ContainerListSearch } from './schemas'

const pageSizeLabels = {
  10: '10',
  20: '20',
  50: '50',
} as const satisfies Record<ContainerListSearch['pageSize'], PageSize>
const pageSizeValues = {
  '10': 10,
  '20': 20,
  '50': 50,
} as const satisfies Record<PageSize, ContainerListSearch['pageSize']>

const optionalColumns = [
  'Type',
  'Status',
  'Plan',
  'Auto Renewal',
  'Expiry',
] as const
type OptionalColumn = (typeof optionalColumns)[number]

function toggle<T>(list: ReadonlyArray<T>, value: T, on: boolean): Array<T> {
  const rest = list.filter((item) => item !== value)
  return on ? [...rest, value] : rest
}

function FilterMenu<T extends string>({
  label,
  icon: IconComponent,
  options,
  selected,
  renderOption,
  onChange,
}: {
  label: string
  icon: Icon
  options: ReadonlyArray<T>
  selected: ReadonlyArray<T>
  renderOption: (value: T) => string
  onChange: (next: Array<T>) => void
}) {
  return (
    <Menu
      trigger={
        <Button variant="outline">
          <IconComponent size={16} aria-hidden />
          {label}
          {selected.length > 0 ? (
            <span className="rounded-md bg-rd-neutral-bg px-1.5 text-xs text-rd-muted">
              {selected.length}
            </span>
          ) : null}
        </Button>
      }
    >
      <MenuLabel>Filter by {label.toLowerCase()}</MenuLabel>
      {options.map((option) => (
        <MenuCheckboxItem
          key={option}
          checked={selected.includes(option)}
          onCheckedChange={(on) => onChange(toggle(selected, option, on))}
        >
          {renderOption(option)}
        </MenuCheckboxItem>
      ))}
    </Menu>
  )
}

export function ContainerList({
  search,
  onSearchChange,
}: {
  search: ContainerListSearch
  onSearchChange: (patch: Partial<ContainerListSearch>) => void
}) {
  const toast = useToast()
  const [hidden, setHidden] = useState<ReadonlyArray<OptionalColumn>>([])
  const [autoRenew, setAutoRenew] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(containers.map((c) => [c.name, c.autoRenew])),
  )
  const show = (column: OptionalColumn) => !hidden.includes(column)

  const filtered = filterContainers(containers, search)
  const pageCount = Math.max(Math.ceil(filtered.length / search.pageSize), 1)
  const page = Math.min(search.page, pageCount)
  const rows = filtered.slice(
    (page - 1) * search.pageSize,
    page * search.pageSize,
  )
  const hasFilters =
    search.q !== '' || search.status.length > 0 || search.plan.length > 0

  return (
    <>
      <PageHeader
        title="Containers"
        description="Manage your docker containers and microservices"
        actions={
          <Link to="/containers/new" className={buttonClasses()}>
            <PlusIcon size={16} aria-hidden />
            Deploy Container
          </Link>
        }
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-[260px]">
            <MagnifyingGlassIcon
              size={16}
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-rd-muted"
            />
            <Input
              type="search"
              aria-label="Filter containers"
              placeholder="Filter by name or type..."
              value={search.q}
              onChange={(event) =>
                onSearchChange({ q: event.target.value, page: 1 })
              }
              className="pl-9"
            />
          </div>
          <FilterMenu
            label="Status"
            icon={PlusCircleIcon}
            options={containerStatuses}
            selected={search.status}
            renderOption={(status) => statusMeta[status].label}
            onChange={(status) => onSearchChange({ status, page: 1 })}
          />
          <FilterMenu
            label="Plan"
            icon={PlusCircleIcon}
            options={containerPlans}
            selected={search.plan}
            renderOption={(plan) => plan}
            onChange={(plan) => onSearchChange({ plan, page: 1 })}
          />
        </div>
        <Menu
          align="end"
          trigger={
            <Button variant="outline" className="self-start sm:self-auto">
              <SlidersHorizontalIcon size={16} aria-hidden />
              View
            </Button>
          }
        >
          <MenuLabel>Toggle columns</MenuLabel>
          <MenuSeparator />
          {optionalColumns.map((column) => (
            <MenuCheckboxItem
              key={column}
              checked={show(column)}
              onCheckedChange={(on) =>
                setHidden((prev) => toggle(prev, column, !on))
              }
            >
              {column}
            </MenuCheckboxItem>
          ))}
        </Menu>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No containers match your filters">
          {hasFilters ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                onSearchChange({ q: '', status: [], plan: [], page: 1 })
              }
            >
              Clear filters
            </Button>
          ) : (
            <Link to="/containers/new" className="text-rd-text underline">
              Deploy your first container
            </Link>
          )}
        </EmptyState>
      ) : (
        <DataTable className="relative">
          <thead>
            <tr>
              <Th className="w-[170px]">Name</Th>
              {show('Type') ? <Th className="w-[220px]">Type</Th> : null}
              {show('Status') ? <Th className="w-[100px]">Status</Th> : null}
              {show('Plan') ? <Th className="w-[110px]">Plan</Th> : null}
              {show('Auto Renewal') ? (
                <Th className="w-[130px]">Auto Renewal</Th>
              ) : null}
              {show('Expiry') ? <Th>Expiry</Th> : null}
              <Th className="w-[90px]">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const status = statusMeta[row.status]
              const renew = autoRenew[row.name] ?? row.autoRenew
              return (
                <tr key={row.name}>
                  <Td className="font-medium whitespace-nowrap">
                    <Link
                      to="/containers/$containerId"
                      params={{ containerId: row.name }}
                      className="hover:underline"
                    >
                      {row.name}
                    </Link>
                  </Td>
                  {show('Type') ? (
                    <Td>
                      <span className="text-rd-muted">{row.type}</span>
                    </Td>
                  ) : null}
                  {show('Status') ? (
                    <Td>
                      <span className="inline-flex items-center gap-2">
                        <StatusDot tone={status.tone} label={status.label} />
                        {row.status === 'pending' ? (
                          <CircleNotchIcon
                            size={12}
                            aria-hidden
                            className="animate-spin text-rd-muted"
                          />
                        ) : null}
                      </span>
                    </Td>
                  ) : null}
                  {show('Plan') ? (
                    <Td>
                      <StackCell
                        main={row.plan}
                        sub={formatRupiah(row.price)}
                      />
                    </Td>
                  ) : null}
                  {show('Auto Renewal') ? (
                    <Td>
                      <Switch
                        aria-label={`Auto renewal for ${row.name}`}
                        checked={renew}
                        onCheckedChange={(checked) => {
                          setAutoRenew((prev) => ({
                            ...prev,
                            [row.name]: checked,
                          }))
                          toast.add({
                            title: `Auto renewal ${checked ? 'enabled' : 'disabled'} for ${row.name}`,
                          })
                        }}
                      />
                    </Td>
                  ) : null}
                  {show('Expiry') ? (
                    <Td>
                      <StackCell main={row.expiry} sub={row.expiryNote} />
                    </Td>
                  ) : null}
                  <Td>
                    <Link
                      to="/containers/$containerId"
                      params={{ containerId: row.name }}
                      className={buttonClasses({ variant: 'outline' })}
                    >
                      Manage
                    </Link>
                  </Td>
                </tr>
              )
            })}
          </tbody>
        </DataTable>
      )}

      <Pagination
        page={page}
        pageCount={pageCount}
        pageSize={pageSizeLabels[search.pageSize]}
        onPageChange={(next) => onSearchChange({ page: next })}
        onPageSizeChange={(size) =>
          onSearchChange({ pageSize: pageSizeValues[size], page: 1 })
        }
      />
    </>
  )
}
