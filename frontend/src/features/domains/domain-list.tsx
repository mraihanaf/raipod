import {
  CircleNotchIcon,
  MagnifyingGlassIcon,
  PlusCircleIcon,
  PlusIcon,
  SlidersHorizontalIcon,
} from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { DataTable, Td, Th } from '#/components/data-table'
import { PageHeader } from '#/components/page-header'
import { Pagination } from '#/components/pagination'
import { EmptyState } from '#/components/states'
import { StatusDot } from '#/components/status-badge'
import {
  Button,
  Input,
  Menu,
  MenuCheckboxItem,
  MenuLabel,
  MenuSeparator,
  MenuItem,
  Switch,
  buttonClasses,
  useToast,
} from '#/components/ui'
import { domainStatusMeta, domainStatuses, domains } from './data'
import type { Domain, DomainStatus } from './data'
import type { DomainListSearch } from './schemas'

const optionalColumns = ['status', 'expiry', 'autoRenew'] as const
type OptionalColumn = (typeof optionalColumns)[number]
const columnLabels: Record<OptionalColumn, string> = {
  status: 'Status',
  expiry: 'Expiry',
  autoRenew: 'Auto Renew',
}

export function filterDomains(
  rows: ReadonlyArray<Domain>,
  q: string,
  statuses: ReadonlyArray<DomainStatus>,
): Array<Domain> {
  const needle = q.trim().toLowerCase()
  return rows.filter(
    (row) =>
      row.name.toLowerCase().includes(needle) &&
      (statuses.length === 0 || statuses.includes(row.status)),
  )
}

export function DomainList({
  search,
  onSearchChange,
}: {
  search: DomainListSearch
  onSearchChange: (patch: Partial<DomainListSearch>) => void
}) {
  const toast = useToast()
  const [autoRenew, setAutoRenew] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(domains.map((d) => [d.name, d.autoRenew])),
  )
  const [hidden, setHidden] = useState<ReadonlyArray<OptionalColumn>>([])
  const shows = (column: OptionalColumn) => !hidden.includes(column)

  const filtered = filterDomains(domains, search.q, search.status)
  const size = Number(search.pageSize)
  const pageCount = Math.max(1, Math.ceil(filtered.length / size))
  const page = Math.min(search.page, pageCount)
  const rows = filtered.slice((page - 1) * size, page * size)

  const toggleStatus = (status: DomainStatus, checked: boolean) =>
    onSearchChange({
      page: 1,
      status: checked
        ? [...search.status, status]
        : search.status.filter((s) => s !== status),
    })

  return (
    <>
      <PageHeader
        title="Domain Management"
        description="Register and manage your domains and DNS records"
        actions={
          <Link to="/domains/new" className={buttonClasses()}>
            <PlusIcon size={16} aria-hidden />
            Add Domain
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-[260px]">
          <MagnifyingGlassIcon
            size={16}
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-rd-muted"
          />
          <Input
            type="search"
            aria-label="Filter by domain name"
            placeholder="Filter by domain name..."
            value={search.q}
            onChange={(event) =>
              onSearchChange({ q: event.target.value, page: 1 })
            }
            className="pl-9"
          />
        </div>
        <Menu
          trigger={
            <Button variant="outline">
              <PlusCircleIcon size={16} aria-hidden />
              Status
              {search.status.length > 0 ? (
                <span className="rounded bg-rd-neutral-bg px-1.5 text-xs">
                  {search.status.length}
                </span>
              ) : null}
            </Button>
          }
        >
          <MenuLabel>Filter by status</MenuLabel>
          {domainStatuses.map((status) => (
            <MenuCheckboxItem
              key={status}
              checked={search.status.includes(status)}
              onCheckedChange={(checked) => toggleStatus(status, checked)}
            >
              {domainStatusMeta[status].label}
            </MenuCheckboxItem>
          ))}
          {search.status.length > 0 ? (
            <>
              <MenuSeparator />
              <MenuItem onClick={() => onSearchChange({ status: [], page: 1 })}>
                Clear filter
              </MenuItem>
            </>
          ) : null}
        </Menu>
        <div className="ml-auto">
          <ViewMenu hidden={hidden} onHiddenChange={setHidden} />
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No domains found">
          Try a different name or clear the status filter.
        </EmptyState>
      ) : (
        <DataTable minWidth="min-w-[720px]">
          <thead>
            <tr>
              <Th className="w-[260px]">Name</Th>
              {shows('status') ? <Th className="w-[140px]">Status</Th> : null}
              {shows('expiry') ? <Th className="w-[220px]">Expiry</Th> : null}
              {shows('autoRenew') ? <Th>Auto Renew</Th> : null}
              <Th className="w-[90px]">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((domain) => {
              const meta = domainStatusMeta[domain.status]
              const renew = autoRenew[domain.name] ?? domain.autoRenew
              return (
                <tr key={domain.name}>
                  <Td className="font-medium">{domain.name}</Td>
                  {shows('status') ? (
                    <Td>
                      <span className="inline-flex items-center gap-2">
                        <StatusDot tone={meta.tone} label={meta.label} />
                        {domain.status === 'pending' ? (
                          <CircleNotchIcon
                            size={12}
                            aria-hidden
                            className="animate-spin text-rd-muted"
                          />
                        ) : null}
                      </span>
                    </Td>
                  ) : null}
                  {shows('expiry') ? (
                    <Td className="whitespace-nowrap">
                      Expires {domain.expires}
                    </Td>
                  ) : null}
                  {shows('autoRenew') ? (
                    <Td>
                      <Switch
                        aria-label={`Auto renew ${domain.name}`}
                        checked={renew}
                        onCheckedChange={(checked) => {
                          setAutoRenew((prev) => ({
                            ...prev,
                            [domain.name]: checked,
                          }))
                          toast.add({
                            title: `Auto renew ${checked ? 'enabled' : 'disabled'} for ${domain.name}`,
                          })
                        }}
                      />
                    </Td>
                  ) : null}
                  <Td>
                    <Link
                      to="/domains/$domainId"
                      params={{ domainId: domain.name }}
                      aria-label={`Manage ${domain.name}`}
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
        pageSize={search.pageSize}
        onPageChange={(next) => onSearchChange({ page: next })}
        onPageSizeChange={(next) => onSearchChange({ pageSize: next, page: 1 })}
      />
    </>
  )
}

function ViewMenu({
  hidden,
  onHiddenChange,
}: {
  hidden: ReadonlyArray<OptionalColumn>
  onHiddenChange: (next: ReadonlyArray<OptionalColumn>) => void
}) {
  return (
    <Menu
      align="end"
      trigger={
        <Button variant="outline">
          <SlidersHorizontalIcon size={16} aria-hidden />
          View
        </Button>
      }
    >
      <MenuLabel>Toggle columns</MenuLabel>
      {optionalColumns.map((column) => (
        <MenuCheckboxItem
          key={column}
          checked={!hidden.includes(column)}
          onCheckedChange={(checked) =>
            onHiddenChange(
              checked
                ? hidden.filter((c) => c !== column)
                : [...hidden, column],
            )
          }
        >
          {columnLabels[column]}
        </MenuCheckboxItem>
      ))}
    </Menu>
  )
}
