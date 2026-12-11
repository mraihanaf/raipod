import {
  DotsThreeIcon,
  MagnifyingGlassIcon,
  PlusCircleIcon,
  PlusIcon,
  SlidersHorizontalIcon,
} from '@phosphor-icons/react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { DataTable, StackCell, Td, Th } from '#/components/data-table'
import { PageHeader } from '#/components/page-header'
import { Pagination } from '#/components/pagination'
import { EmptyState } from '#/components/states'
import { StatusDot } from '#/components/status-badge'
import {
  Button,
  Input,
  Menu,
  MenuCheckboxItem,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  Switch,
  buttonClasses,
  useToast,
} from '#/components/ui'
import { servers, vpsStatusMeta, vpsStatuses } from './data'
import type { Vps, VpsStatus } from './data'
import type { VpsListSearch } from './schemas'

const optionalColumns = ['ip', 'os', 'status', 'created', 'autoRenew'] as const
type OptionalColumn = (typeof optionalColumns)[number]
const columnLabels: Record<OptionalColumn, string> = {
  ip: 'IP Address',
  os: 'OS / Region',
  status: 'Status',
  created: 'Created',
  autoRenew: 'Auto Renew',
}

export function filterServers(
  rows: ReadonlyArray<Vps>,
  q: string,
  statuses: ReadonlyArray<VpsStatus>,
): Array<Vps> {
  const needle = q.trim().toLowerCase()
  return rows.filter(
    (row) =>
      (row.name.toLowerCase().includes(needle) || row.ip.includes(needle)) &&
      (statuses.length === 0 || statuses.includes(row.status)),
  )
}

export function VpsList({
  search,
  onSearchChange,
}: {
  search: VpsListSearch
  onSearchChange: (patch: Partial<VpsListSearch>) => void
}) {
  const toast = useToast()
  const navigate = useNavigate()
  const [autoRenew, setAutoRenew] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(servers.map((s) => [s.name, s.autoRenew])),
  )
  const [hidden, setHidden] = useState<ReadonlyArray<OptionalColumn>>([])
  const shows = (column: OptionalColumn) => !hidden.includes(column)

  const filtered = filterServers(servers, search.q, search.status)
  const size = Number(search.pageSize)
  const pageCount = Math.max(1, Math.ceil(filtered.length / size))
  const page = Math.min(search.page, pageCount)
  const rows = filtered.slice((page - 1) * size, page * size)

  const toggleStatus = (status: VpsStatus, checked: boolean) =>
    onSearchChange({
      page: 1,
      status: checked
        ? [...search.status, status]
        : search.status.filter((s) => s !== status),
    })

  return (
    <>
      <PageHeader
        title="Virtual Private Servers"
        description="High-performance instances for your heavy workloads"
        actions={
          <Link to="/vps/new" className={buttonClasses()}>
            <PlusIcon size={16} aria-hidden />
            Create VPS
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
            aria-label="Filter by name or IP"
            placeholder="Filter by name or IP..."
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
          {vpsStatuses.map((status) => (
            <MenuCheckboxItem
              key={status}
              checked={search.status.includes(status)}
              onCheckedChange={(checked) => toggleStatus(status, checked)}
            >
              {vpsStatusMeta[status].label}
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
                checked={shows(column)}
                onCheckedChange={(checked) =>
                  setHidden((prev) =>
                    checked
                      ? prev.filter((c) => c !== column)
                      : [...prev, column],
                  )
                }
              >
                {columnLabels[column]}
              </MenuCheckboxItem>
            ))}
          </Menu>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No servers found">
          Try a different name or IP, or clear the status filter.
        </EmptyState>
      ) : (
        <DataTable minWidth="min-w-[920px]">
          <thead>
            <tr>
              <Th className="w-[190px]">Name</Th>
              {shows('ip') ? <Th className="w-[170px]">IP Address</Th> : null}
              {shows('os') ? <Th className="w-[220px]">OS / Region</Th> : null}
              {shows('status') ? <Th className="w-[120px]">Status</Th> : null}
              {shows('created') ? <Th className="w-[130px]">Created</Th> : null}
              {shows('autoRenew') ? <Th>Auto Renew</Th> : null}
              <Th className="w-[68px]">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((server) => {
              const meta = vpsStatusMeta[server.status]
              const renew = autoRenew[server.name] ?? server.autoRenew
              return (
                <tr key={server.name}>
                  <Td className="font-medium">
                    <Link
                      to="/vps/$vpsId"
                      params={{ vpsId: server.name }}
                      className="hover:underline"
                    >
                      {server.name}
                    </Link>
                  </Td>
                  {shows('ip') ? (
                    <Td>
                      <span className="text-rd-muted">{server.ip}</span>
                    </Td>
                  ) : null}
                  {shows('os') ? (
                    <Td>
                      <StackCell main={server.os} sub={server.region} />
                    </Td>
                  ) : null}
                  {shows('status') ? (
                    <Td>
                      <StatusDot tone={meta.tone} label={meta.label} />
                    </Td>
                  ) : null}
                  {shows('created') ? <Td>{server.created}</Td> : null}
                  {shows('autoRenew') ? (
                    <Td>
                      <Switch
                        aria-label={`Auto renew ${server.name}`}
                        checked={renew}
                        onCheckedChange={(checked) => {
                          setAutoRenew((prev) => ({
                            ...prev,
                            [server.name]: checked,
                          }))
                          toast.add({
                            title: `Auto renew ${checked ? 'enabled' : 'disabled'} for ${server.name}`,
                          })
                        }}
                      />
                    </Td>
                  ) : null}
                  <Td>
                    <Menu
                      align="end"
                      trigger={
                        <Button
                          variant="outline"
                          size="icon"
                          aria-label={`Actions for ${server.name}`}
                        >
                          <DotsThreeIcon size={16} weight="bold" aria-hidden />
                        </Button>
                      }
                    >
                      <MenuItem
                        onClick={() =>
                          void navigate({
                            to: '/vps/$vpsId',
                            params: { vpsId: server.name },
                          })
                        }
                      >
                        Manage
                      </MenuItem>
                      <MenuItem
                        onClick={() =>
                          toast.add({ title: `Restarting ${server.name}` })
                        }
                      >
                        Restart
                      </MenuItem>
                      <MenuSeparator />
                      <MenuItem
                        className="text-rd-err"
                        onClick={() =>
                          toast.add({ title: `Stopping ${server.name}` })
                        }
                      >
                        Stop
                      </MenuItem>
                    </Menu>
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
