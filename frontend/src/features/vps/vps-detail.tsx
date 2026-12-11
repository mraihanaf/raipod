import {
  ArrowCircleUpIcon,
  ArrowsClockwiseIcon,
  CalendarCheckIcon,
  ChartBarIcon,
  GearIcon,
  KeyIcon,
  MonitorIcon,
  ShieldIcon,
  TerminalWindowIcon,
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
  useToast,
} from '#/components/ui'
import { findServer, vpsStatusMeta } from './data'
import type { VpsTab } from './data'
import { BackButton } from '#/components/back-button'
import { VpsAccess } from './vps-access'

const tabs: ReadonlyArray<{ value: VpsTab; label: string; icon: Icon }> = [
  { value: 'access', label: 'Access', icon: MonitorIcon },
  { value: 'usage', label: 'Usage', icon: ChartBarIcon },
  { value: 'firewall', label: 'Firewall', icon: ShieldIcon },
  { value: 'renew', label: 'Renew', icon: CalendarCheckIcon },
  { value: 'upgrade', label: 'Upgrade', icon: ArrowCircleUpIcon },
  { value: 'configuration', label: 'Configuration', icon: GearIcon },
]

export function VpsDetail({
  vpsId,
  tab,
  onTabChange,
}: {
  vpsId: string
  tab: VpsTab
  onTabChange: (tab: VpsTab) => void
}) {
  const toast = useToast()
  const server = findServer(vpsId)

  if (!server) {
    return (
      <EmptyState title="VPS not found">
        <p>
          No server named <span className="font-mono">{vpsId}</span>.{' '}
          <Link to="/vps" className="text-rd-accent hover:underline">
            Back to VPS
          </Link>
        </p>
      </EmptyState>
    )
  }

  const meta = vpsStatusMeta[server.status]
  const actions = [
    {
      label: 'Restart',
      icon: ArrowsClockwiseIcon,
      toast: `Restarting ${server.name}`,
    },
    {
      label: 'Reset Password',
      icon: KeyIcon,
      toast: `Password reset sent for ${server.name}`,
    },
    {
      label: 'Web Console',
      icon: TerminalWindowIcon,
      toast: `Opening web console for ${server.name}`,
    },
  ]

  return (
    <>
      <PageHeader
        leading={<BackButton to="/vps" label="Back to VPS" />}
        title={
          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="break-all">{server.name}</span>
            <StatusDot tone={meta.tone} label={meta.label} />
          </span>
        }
        description={`vps • Created on ${server.created}`}
        actions={actions.map(({ label, icon: ActionIcon, toast: title }) => (
          <Button
            key={label}
            variant="outline"
            onClick={() => toast.add({ title })}
          >
            <ActionIcon size={16} aria-hidden />
            {label}
          </Button>
        ))}
      />

      <Tabs value={tab} onValueChange={onTabChange}>
        <TabsList>
          {tabs.map(({ value, label, icon: TabIcon }) => (
            <Tab key={value} value={value}>
              <TabIcon size={16} aria-hidden />
              {label}
            </Tab>
          ))}
        </TabsList>
        <TabsPanel value="access">
          <VpsAccess server={server} />
        </TabsPanel>
        {tabs
          .filter((t) => t.value !== 'access')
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
