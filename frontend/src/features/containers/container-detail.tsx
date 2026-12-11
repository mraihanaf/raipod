import {
  ArrowSquareOutIcon,
  ArrowsClockwiseIcon,
  ArrowsOutIcon,
  CaretRightIcon,
  GearIcon,
  HardDriveIcon,
  RocketLaunchIcon,
  ShareNetworkIcon,
  SlidersIcon,
  SquaresFourIcon,
  StopCircleIcon,
  TerminalWindowIcon,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { DataTable, Td, Th } from '#/components/data-table'
import { PageHeader } from '#/components/page-header'
import { Sparkline } from '#/components/sparkline'
import { EmptyState } from '#/components/states'
import { StatusDot } from '#/components/status-badge'
import {
  Button,
  Switch,
  Tab,
  Tabs,
  TabsList,
  TabsPanel,
  useToast,
} from '#/components/ui'
import { BackButton } from '#/components/back-button'
import { findContainer, statusMeta } from './data'
import type { Container } from './data'
import { Panel, PanelHeader } from '#/components/panel'
import type { ContainerTab } from './schemas'

const tabs: ReadonlyArray<{ value: ContainerTab; label: string; icon: Icon }> =
  [
    { value: 'overview', label: 'Overview', icon: SquaresFourIcon },
    { value: 'logs', label: 'Logs', icon: TerminalWindowIcon },
    { value: 'environment', label: 'Environment', icon: SlidersIcon },
    { value: 'volumes', label: 'Volumes', icon: HardDriveIcon },
    { value: 'network', label: 'Network', icon: ShareNetworkIcon },
    { value: 'settings', label: 'Settings', icon: GearIcon },
  ]

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

function MetricCard({
  label,
  value,
  sub,
  points,
}: {
  label: string
  value: string
  sub: string
  points: ReadonlyArray<number>
}) {
  return (
    <Panel className="gap-2 p-5">
      <span className="text-xs font-medium text-rd-muted uppercase">
        {label}
      </span>
      <span className="text-2xl leading-tight font-semibold">{value}</span>
      <span className="text-xs text-rd-muted">{sub}</span>
      <Sparkline points={points} className="h-14 text-rd-text" />
    </Panel>
  )
}

function InfoRows({
  rows,
}: {
  rows: ReadonlyArray<{ key: string; value: string }>
}) {
  return (
    <dl className="flex flex-col gap-2.5">
      {rows.map((row) => (
        <div
          key={row.key}
          className="flex justify-between gap-4 border-b border-rd-border pb-2.5 text-sm"
        >
          <dt className="text-rd-muted">{row.key}</dt>
          <dd className="min-w-0 truncate text-right font-medium">
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function QuickAction({
  icon: ActionIcon,
  title,
  description,
  onClick,
}: {
  icon: Icon
  title: string
  description: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl border border-rd-border p-3 text-left transition-colors hover:bg-rd-neutral-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rd-accent"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-rd-neutral-bg">
        <ActionIcon size={16} aria-hidden />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-medium">{title}</span>
        <span className="text-xs text-rd-muted">{description}</span>
      </span>
      <CaretRightIcon size={16} aria-hidden className="text-rd-muted" />
    </button>
  )
}

function demoLogs(container: Container): ReadonlyArray<string> {
  return [
    `2026-02-19T08:00:01Z  pulling image ${container.type}`,
    `2026-02-19T08:00:04Z  image pulled, starting container ${container.containerId}`,
    `2026-02-19T08:00:05Z  listening on 0.0.0.0:${container.port}`,
    '2026-02-19T08:00:06Z  health check passed',
    '2026-02-19T08:12:44Z  GET / 200 3ms',
    '2026-02-19T08:12:45Z  GET /favicon.ico 404 1ms',
  ]
}

export function ContainerDetail({
  containerId,
  tab,
  onTabChange,
}: {
  containerId: string
  tab: ContainerTab
  onTabChange: (tab: ContainerTab) => void
}) {
  const toast = useToast()
  const container = findContainer(containerId)
  const [autoRenew, setAutoRenew] = useState(container?.autoRenew ?? false)

  if (!container) {
    return (
      <>
        <PageHeader
          leading={<BackButton to="/containers" label="Back to containers" />}
          title="Container not found"
          description={`No container named "${containerId}".`}
        />
        <EmptyState title="This container does not exist">
          <Link to="/containers" className="text-rd-text underline">
            Back to containers
          </Link>
        </EmptyState>
      </>
    )
  }

  const status = statusMeta[container.status]
  const notify = (title: string) =>
    toast.add({ title, description: container.name })
  const { metrics } = container

  return (
    <>
      <PageHeader
        leading={<BackButton to="/containers" label="Back to containers" />}
        title={
          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 break-all">
            {container.name}
            <StatusDot tone={status.tone} label={status.runtime} />
          </span>
        }
        description={`${container.type} • ${container.region} • ${container.uptime}`}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => window.open(container.url, '_blank', 'noopener')}
            >
              <ArrowSquareOutIcon size={16} aria-hidden />
              Open URL
            </Button>
            <Button
              variant="outline"
              onClick={() => notify('Redeploy started')}
            >
              <RocketLaunchIcon size={16} aria-hidden />
              Redeploy
            </Button>
            <Button
              variant="outline"
              onClick={() => notify('Container restarting')}
            >
              <ArrowsClockwiseIcon size={16} aria-hidden />
              Restart
            </Button>
            <Button
              variant="danger"
              onClick={() => notify('Container stopped')}
            >
              <StopCircleIcon size={16} aria-hidden />
              Stop
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="CPU Usage"
          value={`${metrics.cpuPercent}%`}
          sub={`of ${plural(container.cpuCores, 'core')}`}
          points={metrics.cpuSeries}
        />
        <MetricCard
          label="Memory"
          value={metrics.memoryUsed}
          sub={`of ${container.memoryGb} GB`}
          points={metrics.memorySeries}
        />
        <MetricCard
          label="Network In"
          value={metrics.networkIn}
          sub="inbound"
          points={metrics.networkInSeries}
        />
        <MetricCard
          label="Network Out"
          value={metrics.networkOut}
          sub="outbound"
          points={metrics.networkOutSeries}
        />
      </div>

      <Tabs value={tab} onValueChange={onTabChange} className="gap-6">
        <div className="w-fit max-w-full">
          <TabsList>
            {tabs.map(({ value, label, icon: TabIcon }) => (
              <Tab key={value} value={value}>
                <TabIcon size={16} aria-hidden />
                {label}
              </Tab>
            ))}
          </TabsList>
        </div>

        <TabsPanel value="overview">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Panel>
              <PanelHeader title="Container Info" />
              <InfoRows
                rows={[
                  { key: 'Container ID', value: container.containerId },
                  { key: 'Image', value: container.type },
                  { key: 'Region', value: container.region },
                  { key: 'CPU', value: plural(container.cpuCores, 'core') },
                  { key: 'Memory', value: `${container.memoryGb} GB` },
                  { key: 'Port', value: String(container.port) },
                  { key: 'Restarts', value: String(container.restarts) },
                  { key: 'Created', value: container.created },
                ]}
              />
            </Panel>
            <Panel>
              <PanelHeader title="Quick Actions" />
              <div className="flex flex-col gap-4">
                <QuickAction
                  icon={RocketLaunchIcon}
                  title="Redeploy Container"
                  description="Pull latest image and restart"
                  onClick={() => notify('Redeploy started')}
                />
                <QuickAction
                  icon={TerminalWindowIcon}
                  title="View Real-time Logs"
                  description="Stream live container output"
                  onClick={() => onTabChange('logs')}
                />
                <QuickAction
                  icon={ArrowsOutIcon}
                  title="Scale Resources"
                  description="Adjust CPU and memory"
                  onClick={() => onTabChange('settings')}
                />
                <QuickAction
                  icon={HardDriveIcon}
                  title="Manage Volumes"
                  description="Add or remove persistent storage"
                  onClick={() => onTabChange('volumes')}
                />
              </div>
            </Panel>
          </div>
        </TabsPanel>

        <TabsPanel value="logs">
          <Panel>
            <PanelHeader
              title="Logs"
              description="Most recent output from the container."
            />
            <pre className="overflow-x-auto rounded-lg bg-rd-sidebar p-4 font-mono text-xs leading-relaxed text-rd-text">
              {demoLogs(container).join('\n')}
            </pre>
          </Panel>
        </TabsPanel>

        <TabsPanel value="environment">
          {container.env.length === 0 ? (
            <EmptyState title="No environment variables" />
          ) : (
            <DataTable minWidth="min-w-[480px]">
              <thead>
                <tr>
                  <Th>Key</Th>
                  <Th>Value</Th>
                </tr>
              </thead>
              <tbody>
                {container.env.map((env) => (
                  <tr key={env.key}>
                    <Td>
                      <span className="font-mono text-xs">{env.key}</span>
                    </Td>
                    <Td>
                      <span className="font-mono text-xs text-rd-muted">
                        {env.value}
                      </span>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          )}
        </TabsPanel>

        <TabsPanel value="volumes">
          <EmptyState title="No volumes attached">
            Persistent volumes you mount on this container will show up here.
          </EmptyState>
        </TabsPanel>

        <TabsPanel value="network">
          <Panel>
            <PanelHeader title="Network" />
            <InfoRows
              rows={[
                { key: 'Public URL', value: container.url },
                { key: 'Container Port', value: String(container.port) },
                {
                  key: 'Internal Host',
                  value: `${container.name}.internal:${container.port}`,
                },
                { key: 'Region', value: container.region },
              ]}
            />
          </Panel>
        </TabsPanel>

        <TabsPanel value="settings">
          <Panel>
            <PanelHeader title="Settings" />
            <div className="flex items-center justify-between gap-4 border-b border-rd-border pb-4">
              <div className="flex flex-col">
                <span className="text-sm font-medium">Auto Renewal</span>
                <span className="text-xs text-rd-muted">
                  Renew the plan automatically before it expires.
                </span>
              </div>
              <Switch
                aria-label="Auto renewal"
                checked={autoRenew}
                onCheckedChange={(checked) => {
                  setAutoRenew(checked)
                  notify(`Auto renewal ${checked ? 'enabled' : 'disabled'}`)
                }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col">
                <span className="text-sm font-medium">Delete Container</span>
                <span className="text-xs text-rd-muted">
                  Permanently remove this container and its data.
                </span>
              </div>
              <Button
                variant="danger"
                onClick={() => notify('Delete requested')}
              >
                Delete
              </Button>
            </div>
          </Panel>
        </TabsPanel>
      </Tabs>
    </>
  )
}
