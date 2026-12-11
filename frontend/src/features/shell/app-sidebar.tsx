import {
  ArrowsVerticalIcon,
  CaretDownIcon,
  CaretRightIcon,
  MoonIcon,
  SignOutIcon,
  SunIcon,
  WalletIcon,
} from '@phosphor-icons/react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Menu, MenuItem, MenuLabel, MenuSeparator } from '#/components/ui'
import { cn } from '#/lib/cn'
import { useTheme } from '#/lib/theme'
import { demoUser, platformNav, settingsNav } from './nav'
import type { NavItem } from './nav'

const itemClasses =
  'flex h-8 w-full items-center gap-2 rounded-lg px-2 text-sm text-rd-text transition-colors hover:bg-rd-active focus-visible:outline-2 focus-visible:outline-rd-accent'
const activeClasses = 'bg-rd-active font-medium'

function NavGroup({
  label,
  items,
  onNavigate,
}: {
  label: string
  items: ReadonlyArray<NavItem>
  onNavigate: (() => void) | undefined
}) {
  return (
    <div className="flex flex-col gap-1">
      <p className="flex h-8 items-center px-2 text-xs font-medium text-rd-muted/70">
        {label}
      </p>
      <ul className="flex flex-col gap-1">
        {items.map((item) => (
          <li key={item.label}>
            <Link
              to={item.to}
              onClick={onNavigate}
              className={itemClasses}
              activeProps={{ className: activeClasses }}
              activeOptions={{ exact: false }}
            >
              <item.icon size={16} aria-hidden />
              <span className="flex-1">{item.label}</span>
              {item.children ? (
                <CaretDownIcon
                  size={16}
                  className="text-rd-muted"
                  aria-hidden
                />
              ) : null}
              {item.section ? (
                <CaretRightIcon
                  size={16}
                  className="text-rd-muted"
                  aria-hidden
                />
              ) : null}
            </Link>
            {item.children ? (
              <ul className="mt-0.5 ml-3.5 flex flex-col gap-0.5 border-l border-rd-border py-0.5 pl-2.5">
                {item.children.map((child) => (
                  <li key={child.label}>
                    <Link
                      to={child.to}
                      onClick={onNavigate}
                      className="flex h-7 items-center rounded-lg px-2.5 text-sm text-rd-text transition-colors hover:bg-rd-active"
                      activeProps={{ className: activeClasses }}
                      activeOptions={{ exact: true }}
                    >
                      {child.label}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  )
}

function UserMenu() {
  const navigate = useNavigate()
  const { theme, setTheme } = useTheme()
  return (
    <Menu
      align="start"
      trigger={
        <button
          type="button"
          className="flex h-12 w-full items-center gap-2 rounded-lg p-2 text-left transition-colors hover:bg-rd-active focus-visible:outline-2 focus-visible:outline-rd-accent"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-rd-accent text-sm font-semibold text-white">
            {demoUser.name.charAt(0)}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium text-rd-text">
              {demoUser.name}
            </span>
            <span className="truncate text-xs text-rd-muted">
              {demoUser.email}
            </span>
          </span>
          <ArrowsVerticalIcon size={16} className="text-rd-muted" aria-hidden />
        </button>
      }
    >
      <MenuLabel>{demoUser.email}</MenuLabel>
      <MenuSeparator />
      <MenuItem onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
        {theme === 'dark' ? (
          <SunIcon size={16} aria-hidden />
        ) : (
          <MoonIcon size={16} aria-hidden />
        )}
        {theme === 'dark' ? 'Light mode' : 'Dark mode'}
      </MenuItem>
      <MenuItem onClick={() => void navigate({ to: '/sign-in' })}>
        <SignOutIcon size={16} aria-hidden />
        Sign out
      </MenuItem>
    </Menu>
  )
}

/** Sidebar content; rendered fixed on desktop and inside a Sheet on mobile. */
export function AppSidebar({
  onNavigate,
  className,
}: {
  /** Called after a link is followed (closes the mobile sheet). */
  onNavigate?: () => void
  className?: string
}) {
  return (
    <nav
      aria-label="Main"
      className={cn(
        'flex h-full w-64 flex-col gap-2 overflow-y-auto bg-rd-sidebar p-2',
        className,
      )}
    >
      <div className="flex h-12 items-center p-2">
        <Link
          to="/dashboard"
          onClick={onNavigate}
          className="text-sm leading-tight font-medium text-rd-text"
        >
          Raipod
        </Link>
      </div>
      <Link
        to="/billing"
        onClick={onNavigate}
        className="flex h-10 items-center justify-between rounded-lg border border-rd-border bg-rd-bg px-3 text-sm"
      >
        <span className="flex items-center gap-2 text-rd-muted">
          <WalletIcon size={16} aria-hidden />
          Balance
        </span>
        <span className="font-medium text-rd-text">{demoUser.balance}</span>
      </Link>
      <div className="pt-2">
        <NavGroup
          label="Platform"
          items={platformNav}
          onNavigate={onNavigate}
        />
      </div>
      <div className="pt-4">
        <NavGroup
          label="Settings"
          items={settingsNav}
          onNavigate={onNavigate}
        />
      </div>
      <div className="flex-1" />
      <UserMenu />
    </nav>
  )
}
