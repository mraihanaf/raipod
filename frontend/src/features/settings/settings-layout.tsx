import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { PageHeader } from '#/components/page-header'

const sections = [
  { to: '/settings/profile', label: 'Profile' },
  { to: '/settings/account', label: 'Account' },
  { to: '/settings/appearance', label: 'Appearance' },
  { to: '/settings/notifications', label: 'Notifications' },
  { to: '/settings/display', label: 'Display' },
] as const

/** Settings page frame: header, section nav (row on mobile, column at lg+), section content. */
export function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PageHeader
        title="Settings"
        description="Manage your account settings and preferences"
      />
      <div className="flex min-w-0 flex-col gap-6 lg:flex-row lg:gap-8">
        <nav
          aria-label="Settings"
          className="-mx-1 flex shrink-0 gap-1 overflow-x-auto px-1 lg:mx-0 lg:w-[200px] lg:flex-col lg:overflow-visible lg:px-0"
        >
          {sections.map((section) => (
            <Link
              key={section.to}
              to={section.to}
              className="flex h-9 shrink-0 items-center rounded-lg px-3 text-sm whitespace-nowrap transition-colors hover:bg-rd-active focus-visible:outline-2 focus-visible:outline-rd-accent"
              activeProps={{
                className: 'bg-rd-active font-medium text-rd-text',
              }}
              inactiveProps={{ className: 'text-rd-muted' }}
            >
              {section.label}
            </Link>
          ))}
        </nav>
        <div className="flex min-w-0 flex-1 flex-col gap-6">{children}</div>
      </div>
    </>
  )
}
