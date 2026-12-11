import {
  CubeIcon,
  DatabaseIcon,
  GlobeIcon,
  HardDrivesIcon,
  PlusIcon,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { PageHeader } from '#/components/page-header'
import { needsAttention, services } from './data'
import { DashboardCard, ServiceList } from './service-list'

const createActions: ReadonlyArray<{
  label: string
  icon: Icon
  to: '/containers/new' | '/vps/new' | '/databases/new' | '/domains/new'
}> = [
  { label: 'Deploy container', icon: CubeIcon, to: '/containers/new' },
  { label: 'Create VPS', icon: HardDrivesIcon, to: '/vps/new' },
  { label: 'Create database', icon: DatabaseIcon, to: '/databases/new' },
  { label: 'Add domain', icon: GlobeIcon, to: '/domains/new' },
]

export function Dashboard() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Every service, with its health."
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {services.map((service) => (
          <DashboardCard
            key={service.title}
            title={service.title}
            description={service.description}
            action={
              <Link
                to={service.to}
                className="shrink-0 text-xs text-rd-muted hover:text-rd-text"
                aria-label={`Manage ${service.title}`}
              >
                Manage
              </Link>
            }
          >
            <ServiceList rows={service.rows} />
          </DashboardCard>
        ))}
      </div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <DashboardCard
          title="Needs attention"
          description="Expired or pending"
          className="lg:flex-1"
        >
          <ServiceList rows={needsAttention} />
        </DashboardCard>
        <DashboardCard title="Create" className="lg:w-[380px] lg:shrink-0">
          <ul className="flex flex-col gap-4">
            {createActions.map(({ label, icon: ActionIcon, to }) => (
              <li key={to}>
                <Link
                  to={to}
                  className="flex h-10 items-center gap-2.5 rounded-lg border border-rd-border px-3 text-sm text-rd-text transition-colors hover:bg-rd-neutral-bg focus-visible:outline-2 focus-visible:outline-rd-accent"
                >
                  <ActionIcon size={16} aria-hidden className="text-rd-muted" />
                  <span className="flex-1">{label}</span>
                  <PlusIcon size={14} aria-hidden className="text-rd-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </DashboardCard>
      </div>
    </>
  )
}
