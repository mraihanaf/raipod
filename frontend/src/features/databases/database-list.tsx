import {
  MagnifyingGlassIcon,
  PlusCircleIcon,
  PlusIcon,
  SlidersHorizontalIcon,
} from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { DataTable, StackCell, Td, Th } from '#/components/data-table'
import { PageHeader } from '#/components/page-header'
import { Pagination } from '#/components/pagination'
import { EmptyState } from '#/components/states'
import { StatusDot } from '#/components/status-badge'
import {
  Button,
  Menu,
  MenuCheckboxItem,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  Switch,
  buttonClasses,
  useToast,
} from '#/components/ui'
import { databaseRegions, databaseStatuses, databases } from './data'
import type { Database } from './data'
import type { DatabaseListSearch } from './schemas'

const columns = ['Type', 'Region / Storage', 'Status', 'Auto Renew'] as const
type Column = (typeof columns)[number]

function toggle<T>(list: ReadonlyArray<T>, value: T, on: boolean): Array<T> {
  return on ? [...list, value] : list.filter((item) => item !== value)
}

export function filterDatabases(
  rows: ReadonlyArray<Database>,
  search: Pick<DatabaseListSearch, 'q' | 'status' | 'region'>,
): ReadonlyArray<Database> {
  const q = search.q.trim().toLowerCase()
  return rows.filter(
    (db) =>
      (q === '' ||
        db.name.toLowerCase().includes(q) ||
        db.type.toLowerCase().includes(q)) &&
      (search.status.length === 0 || search.status.includes(db.status)) &&
      (search.region.length === 0 || search.region.includes(db.region)),
  )
}

function FilterButton({ label, count }: { label: string; count: number }) {
  return (
    <Button variant="outline">
      <PlusCircleIcon size={16} aria-hidden />
      {label}
      {count > 0 ? (
        <span className="rounded-md bg-rd-neutral-bg px-1.5 text-xs text-rd-muted">
          {count}
        </span>
      ) : null}
    </Button>
  )
}

export function DatabaseList({
  search,
  onSearchChange,
}: {
  search: DatabaseListSearch
  onSearchChange: (patch: Partial<DatabaseListSearch>) => void
}) {
  const toast = useToast()
  const [autoRenew, setAutoRenew] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(databases.map((db) => [db.name, db.autoRenew])),
  )
  const [hidden, setHidden] = useState<ReadonlyArray<Column>>([])
  const show = (column: Column) => !hidden.includes(column)

  const filtered = filterDatabases(databases, search)
  const size = Number(search.pageSize)
  const pageCount = Math.max(1, Math.ceil(filtered.length / size))
  const page = Math.min(search.page, pageCount)
  const rows = filtered.slice((page - 1) * size, page * size)
  const filtering =
    search.q !== '' || search.status.length > 0 || search.region.length > 0

  return (
    <>
      <PageHeader
        title="Databases"
        description="Provision and manage your managed databases"
        actions={
          <Link to="/databases/new" className={buttonClasses()}>
            <PlusIcon size={16} aria-hidden />
            Create Database
          </Link>
        }
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-9 w-full items-center gap-2 rounded-lg border border-rd-border px-3 sm:w-[260px]">
            <MagnifyingGlassIcon
              size={16}
              className="shrink-0 text-rd-muted"
              aria-hidden
            />
            <input
              type="search"
              aria-label="Filter databases"
              placeholder="Filter by name or type..."
              value={search.q}
              onChange={(event) =>
                onSearchChange({ q: event.target.value, page: 1 })
              }
              className="w-full min-w-0 bg-transparent text-sm text-rd-text outline-none placeholder:text-rd-muted"
            />
          </label>
          <Menu
            trigger={
              <FilterButton label="Status" count={search.status.length} />
            }
          >
            <MenuLabel>Status</MenuLabel>
            {databaseStatuses.map((status) => (
              <MenuCheckboxItem
                key={status}
                checked={search.status.includes(status)}
                onCheckedChange={(on) =>
                  onSearchChange({
                    status: toggle(search.status, status, on),
                    page: 1,
                  })
                }
              >
                {status}
              </MenuCheckboxItem>
            ))}
            {search.status.length > 0 ? (
              <>
                <MenuSeparator />
                <MenuItem
                  onClick={() => onSearchChange({ status: [], page: 1 })}
                >
                  Clear filters
                </MenuItem>
              </>
            ) : null}
          </Menu>
          <Menu
            trigger={
              <FilterButton label="Region" count={search.region.length} />
            }
          >
            <MenuLabel>Region</MenuLabel>
            {databaseRegions.map((region) => (
              <MenuCheckboxItem
                key={region}
                checked={search.region.includes(region)}
                onCheckedChange={(on) =>
                  onSearchChange({
                    region: toggle(search.region, region, on),
                    page: 1,
                  })
                }
              >
                {region}
              </MenuCheckboxItem>
            ))}
            {search.region.length > 0 ? (
              <>
                <MenuSeparator />
                <MenuItem
                  onClick={() => onSearchChange({ region: [], page: 1 })}
                >
                  Clear filters
                </MenuItem>
              </>
            ) : null}
          </Menu>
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
          {columns.map((column) => (
            <MenuCheckboxItem
              key={column}
              checked={show(column)}
              onCheckedChange={(on) => setHidden(toggle(hidden, column, !on))}
            >
              {column}
            </MenuCheckboxItem>
          ))}
        </Menu>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title={
            filtering ? 'No databases match your filters' : 'No databases yet'
          }
        >
          {filtering ? (
            <button
              type="button"
              className="text-rd-text underline"
              onClick={() =>
                onSearchChange({ q: '', status: [], region: [], page: 1 })
              }
            >
              Clear filters
            </button>
          ) : (
            <Link to="/databases/new" className="text-rd-text underline">
              Create your first database
            </Link>
          )}
        </EmptyState>
      ) : (
        <DataTable>
          <thead>
            <tr>
              <Th className="w-[190px]">Name</Th>
              {show('Type') ? <Th className="w-[190px]">Type</Th> : null}
              {show('Region / Storage') ? (
                <Th className="w-[210px]">Region / Storage</Th>
              ) : null}
              {show('Status') ? <Th className="w-[120px]">Status</Th> : null}
              {show('Auto Renew') ? <Th>Auto Renew</Th> : null}
              <Th className="relative w-[90px]">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((db) => (
              <tr key={db.name}>
                <Td className="font-medium whitespace-nowrap">{db.name}</Td>
                {show('Type') ? (
                  <Td className="text-rd-muted">{db.type}</Td>
                ) : null}
                {show('Region / Storage') ? (
                  <Td>
                    <StackCell main={db.region} sub={db.storage} />
                  </Td>
                ) : null}
                {show('Status') ? (
                  <Td>
                    <StatusDot
                      tone={db.status === 'Running' ? 'ok' : 'err'}
                      label={db.status}
                    />
                  </Td>
                ) : null}
                {show('Auto Renew') ? (
                  <Td>
                    <Switch
                      aria-label={`Auto renew ${db.name}`}
                      checked={autoRenew[db.name] ?? false}
                      onCheckedChange={(on) => {
                        setAutoRenew((prev) => ({ ...prev, [db.name]: on }))
                        toast.add({
                          title: `Auto renew ${on ? 'enabled' : 'disabled'} for ${db.name}`,
                        })
                      }}
                    />
                  </Td>
                ) : null}
                <Td>
                  <Link
                    to="/databases/$databaseId"
                    params={{ databaseId: db.name }}
                    className={buttonClasses({ variant: 'outline' })}
                  >
                    Manage
                  </Link>
                </Td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}

      <Pagination
        page={page}
        pageCount={pageCount}
        pageSize={search.pageSize}
        onPageChange={(next) => onSearchChange({ page: next })}
        onPageSizeChange={(next) => onSearchChange({ pageSize: next, page: 1 })}
      />
    </>
  )
}
