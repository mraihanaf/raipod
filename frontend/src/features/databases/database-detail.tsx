import {
  ArrowCircleUpIcon,
  ArrowsClockwiseIcon,
  CaretLeftIcon,
  ChartLineIcon,
  ClockCounterClockwiseIcon,
  GearIcon,
  PlugsIcon,
  ShieldCheckIcon,
  StopCircleIcon,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { PageHeader } from '#/components/page-header'
import { Sparkline } from '#/components/sparkline'
import { EmptyState } from '#/components/states'
import { StatusDot } from '#/components/status-badge'
import {
  Button,
  Tab,
  Tabs,
  TabsList,
  TabsPanel,
  buttonClasses,
  useToast,
} from '#/components/ui'
import { ConnectionDetails } from './connection-details'
import { findDatabase } from './data'
import type { Database, DatabaseMetric } from './data'
import { LabeledValue } from './panel'
import { Panel } from '#/components/panel'
import type { DatabaseTab } from './schemas'

const tabs: ReadonlyArray<{ value: DatabaseTab; label: string; icon: Icon }> = [
  { value: 'connection', label: 'Connection', icon: PlugsIcon },
  { value: 'monitoring', label: 'Monitoring', icon: ChartLineIcon },
  { value: 'backups', label: 'Backups', icon: ClockCounterClockwiseIcon },
  { value: 'security', label: 'Security', icon: ShieldCheckIcon },
  { value: 'settings', label: 'Settings', icon: GearIcon },
]

const placeholderTabs = [
  {
    value: 'monitoring',
    title: 'Monitoring',
    body: 'Detailed query and resource charts will appear here.',
  },
  {
    value: 'backups',
    title: 'No backups yet',
    body: 'Automatic daily backups start 24 hours after the database is created.',
  },
  {
    value: 'security',
    title: 'Security',
    body: 'Trusted sources and SSL settings will appear here.',
  },
  {
    value: 'settings',
    title: 'Settings',
    body: 'Rename, resize or delete this database.',
  },
] as const satisfies ReadonlyArray<{
  value: DatabaseTab
  title: string
  body: string
}>

function BackLink() {
  return (
    <Link
      to="/databases"
      aria-label="Back to databases"
      className={buttonClasses({ variant: 'outline', size: 'icon-sm' })}
    >
      <CaretLeftIcon size={16} aria-hidden />
    </Link>
  )
}

function MetricCard({ metric }: { metric: DatabaseMetric }) {
  return (
    <section className="flex min-w-0 flex-col gap-2 rounded-2xl border border-rd-border bg-rd-card p-5">
      <h2 className="text-xs font-medium text-rd-muted">{metric.label}</h2>
      <p className="text-2xl leading-tight font-semibold text-rd-text">
        {metric.value}
      </p>
      <p className="text-xs text-rd-muted">{metric.sub}</p>
      <Sparkline points={metric.points} className="h-14 text-rd-text" />
    </section>
  )
}

function InstanceDetails({ db }: { db: Database }) {
  return (
    <Panel title="Instance Details">
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <LabeledValue label="Engine">{db.type}</LabeledValue>
        <LabeledValue label="Region">{db.region}</LabeledValue>
        <LabeledValue label="Plan">{db.plan}</LabeledValue>
        <LabeledValue label="CPU">{db.cpu}</LabeledValue>
        <LabeledValue label="Memory">{db.memory}</LabeledValue>
        <LabeledValue label="Storage">{db.storage}</LabeledValue>
      </dl>
    </Panel>
  )
}

export function DatabaseDetail({
  databaseId,
  tab,
  onTabChange,
}: {
  databaseId: string
  tab: DatabaseTab
  onTabChange: (tab: DatabaseTab) => void
}) {
  const toast = useToast()
  const db = findDatabase(databaseId)

  if (!db) {
    return (
      <>
        <PageHeader title="Database not found" leading={<BackLink />} />
        <EmptyState title={`No database named “${databaseId}”`}>
          <Link to="/databases" className="text-rd-text underline">
            Back to databases
          </Link>
        </EmptyState>
      </>
    )
  }

  const running = db.status === 'Running'

  return (
    <>
      <PageHeader
        leading={<BackLink />}
        title={
          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="break-all">{db.name}</span>
            <StatusDot
              tone={running ? 'ok' : 'err'}
              label={running ? 'Active' : 'Stopped'}
            />
          </span>
        }
        description={`${db.type} • ${db.region} • Created ${db.createdAt}`}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => toast.add({ title: `Restarting ${db.name}…` })}
            >
              <ArrowsClockwiseIcon size={16} aria-hidden />
              Restart
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                toast.add({ title: `Upgrade requested for ${db.name}` })
              }
            >
              <ArrowCircleUpIcon size={16} aria-hidden />
              Upgrade
            </Button>
            <Button
              variant="danger"
              onClick={() => toast.add({ title: `Stopping ${db.name}…` })}
            >
              <StopCircleIcon size={16} aria-hidden />
              Stop
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {db.metrics.map((metric) => (
          <MetricCard key={metric.label} metric={metric} />
        ))}
      </div>

      <Tabs value={tab} onValueChange={onTabChange} className="gap-6">
        <div className="max-w-full self-start">
          <TabsList className="h-10">
            {tabs.map(({ value, label, icon: TabIcon }) => (
              <Tab key={value} value={value}>
                <TabIcon size={16} aria-hidden />
                {label}
              </Tab>
            ))}
          </TabsList>
        </div>
        <TabsPanel value="connection" className="flex flex-col gap-6">
          <ConnectionDetails db={db} />
          <InstanceDetails db={db} />
        </TabsPanel>
        {placeholderTabs.map((item) => (
          <TabsPanel key={item.value} value={item.value}>
            <EmptyState title={item.title}>{item.body}</EmptyState>
          </TabsPanel>
        ))}
      </Tabs>
    </>
  )
}
