import {
  ArrowSquareOutIcon,
  ArrowsClockwiseIcon,
  GearIcon,
  HardDrivesIcon,
  ListBulletsIcon,
  LockSimpleIcon,
  ShieldCheckIcon,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { PageHeader } from '#/components/page-header'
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
import { domainStatusMeta, findDomain } from './data'
import type { DomainTab } from './data'
import { DnsRecords } from './dns-records'
import { BackButton } from '#/components/back-button'

const tabs: ReadonlyArray<{ value: DomainTab; label: string; icon: Icon }> = [
  { value: 'dns', label: 'DNS Records', icon: ListBulletsIcon },
  { value: 'nameservers', label: 'Nameservers', icon: HardDrivesIcon },
  { value: 'ssl', label: 'SSL / TLS', icon: ShieldCheckIcon },
  { value: 'settings', label: 'Settings', icon: GearIcon },
]

export function DomainDetail({
  domainId,
  tab,
  onTabChange,
}: {
  domainId: string
  tab: DomainTab
  onTabChange: (tab: DomainTab) => void
}) {
  const toast = useToast()
  const domain = findDomain(domainId)

  if (!domain) {
    return (
      <EmptyState title="Domain not found">
        <p>
          No domain named <span className="font-mono">{domainId}</span>.{' '}
          <Link to="/domains" className="text-rd-accent hover:underline">
            Back to domains
          </Link>
        </p>
      </EmptyState>
    )
  }

  const meta = domainStatusMeta[domain.status]
  const stats = [
    { label: 'Domain Status', value: meta.label },
    { label: 'Transfer Lock', value: domain.locked ? 'Locked' : 'Unlocked' },
    {
      label: 'SSL Certificate',
      value: domain.sslActive ? 'Active' : 'Inactive',
    },
    { label: 'Expires In', value: `${domain.daysLeft} days` },
  ]

  return (
    <>
      <PageHeader
        leading={<BackButton to="/domains" label="Back to domains" />}
        title={
          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="break-all">{domain.name}</span>
            <StatusDot tone={meta.tone} label={meta.label} />
            {domain.locked ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                <LockSimpleIcon
                  size={12}
                  aria-hidden
                  className="text-rd-muted"
                />
                Locked
              </span>
            ) : null}
          </span>
        }
        description={`Expires ${domain.expires} • ${domain.daysLeft} days remaining`}
        actions={
          <>
            <a
              href={`https://${domain.name}`}
              target="_blank"
              rel="noreferrer"
              className={buttonClasses({ variant: 'outline' })}
            >
              <ArrowSquareOutIcon size={16} aria-hidden />
              Visit
            </a>
            <Button
              variant="outline"
              onClick={() =>
                toast.add({ title: `Renewal started for ${domain.name}` })
              }
            >
              <ArrowsClockwiseIcon size={16} aria-hidden />
              Renew
            </Button>
          </>
        }
      />

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex min-w-0 flex-col gap-1 rounded-2xl border border-rd-border bg-rd-card p-4"
          >
            <dt className="text-xs text-rd-muted">{stat.label}</dt>
            <dd className="text-base font-semibold text-rd-text">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      <Tabs value={tab} onValueChange={onTabChange}>
        <TabsList>
          {tabs.map(({ value, label, icon: TabIcon }) => (
            <Tab key={value} value={value}>
              <TabIcon size={16} aria-hidden />
              {label}
            </Tab>
          ))}
        </TabsList>
        <TabsPanel value="dns">
          <DnsRecords domain={domain.name} />
        </TabsPanel>
        {tabs
          .filter((t) => t.value !== 'dns')
          .map((t) => (
            <TabsPanel key={t.value} value={t.value}>
              <EmptyState title={`${t.label} coming soon`}>
                This section is not available in the demo yet.
              </EmptyState>
            </TabsPanel>
          ))}
      </Tabs>
    </>
  )
}
