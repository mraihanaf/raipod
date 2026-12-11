import {
  ArrowsVerticalIcon,
  CaretDownIcon,
  MoonIcon,
  SignOutIcon,
  SunIcon,
  WalletIcon,
} from '@phosphor-icons/react'
import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { useId, useState } from 'react'
import {
  Button,
  Menu,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  Tooltip,
} from '#/components/ui'
import { cn } from '#/lib/cn'
import { useTheme } from '#/lib/theme'
import { demoUser, platformNav, settingsNav } from './nav'
import type { NavItem, NavLeaf } from './nav'

/*
 * Collapsing is driven by `data-collapsed` on the <nav> (a Tailwind `group`):
 * the rail animates its width in AppShell, labels clip and fade, and nested
 * links fold away with a grid-rows transition.
 */
const fade =
  'whitespace-nowrap transition-opacity duration-200 group-data-[collapsed]:opacity-0'
const itemClasses =
  'flex h-8 w-full items-center gap-2 overflow-hidden rounded-lg px-2 text-sm text-rd-text transition-colors hover:bg-rd-active focus-visible:outline-2 focus-visible:outline-rd-accent'
const activeClasses = 'bg-rd-active font-medium'

/** A top-level link element (an element, not a component, so Tooltip can attach to it). */
function navLeafLink(item: NavItem, onNavigate: (() => void) | undefined) {
  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      className={itemClasses}
      activeProps={{ className: activeClasses }}
      activeOptions={{ exact: false }}
    >
      <item.icon size={16} className="shrink-0" aria-hidden />
      <span className={cn('flex-1', fade)}>{item.label}</span>
    </Link>
  )
}

/**
 * A parent item with nested links. Expanded sidebar: a disclosure button
 * that folds its links open/closed (auto-opens when you navigate into it).
 * Icon rail: a plain link to the section, since nested links are hidden.
 */
function NavCollapsible({
  item,
  children,
  collapsed,
  onNavigate,
}: {
  item: NavItem
  children: ReadonlyArray<NavLeaf>
  collapsed: boolean
  onNavigate: (() => void) | undefined
}) {
  const inSection = useLocation({
    select: (location) =>
      location.pathname === item.to ||
      location.pathname.startsWith(`${item.to}/`),
  })
  const [open, setOpen] = useState(item.defaultOpen === true || inSection)
  // Entering the section (e.g. from a link elsewhere) opens the group.
  const [wasInSection, setWasInSection] = useState(inSection)
  if (inSection !== wasInSection) {
    setWasInSection(inSection)
    if (inSection) setOpen(true)
  }

  const panelId = useId()
  const expanded = open && !collapsed

  return (
    <>
      {collapsed ? (
        <Tooltip label={item.label}>{navLeafLink(item, onNavigate)}</Tooltip>
      ) : (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className={cn(itemClasses, inSection && activeClasses)}
        >
          <item.icon size={16} className="shrink-0" aria-hidden />
          <span className={cn('flex-1 text-left', fade)}>{item.label}</span>
          <CaretDownIcon
            size={16}
            aria-hidden
            className={cn(
              'shrink-0 text-rd-muted transition-transform duration-200',
              !open && '-rotate-90',
              fade,
            )}
          />
        </button>
      )}
      <div
        id={panelId}
        inert={!expanded}
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none',
          expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <ul className="ml-3.5 flex min-h-0 flex-col gap-0.5 overflow-hidden border-l border-rd-border pl-2.5">
          {children.map((child, i) => (
            <li
              key={child.label}
              className={cn(
                i === 0 && 'mt-0.5',
                i === children.length - 1 && 'mb-0.5',
              )}
            >
              <Link
                to={child.to}
                onClick={onNavigate}
                className="flex h-7 items-center rounded-lg px-2.5 text-sm whitespace-nowrap text-rd-text transition-colors hover:bg-rd-active"
                activeProps={{ className: activeClasses }}
                activeOptions={{ exact: true }}
              >
                {child.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

function NavGroup({
  label,
  items,
  collapsed,
  onNavigate,
}: {
  label: string
  items: ReadonlyArray<NavItem>
  collapsed: boolean
  onNavigate: (() => void) | undefined
}) {
  return (
    <div className="flex flex-col gap-1">
      <p
        className={cn(
          'flex h-8 items-center overflow-hidden px-2 text-xs font-medium text-rd-muted/70 transition-[height,opacity] duration-200 group-data-[collapsed]:h-0',
          fade,
        )}
      >
        {label}
      </p>
      <ul className="flex flex-col gap-1">
        {items.map((item) => (
          <li key={item.label}>
            {item.children ? (
              <NavCollapsible
                item={item}
                collapsed={collapsed}
                onNavigate={onNavigate}
              >
                {item.children}
              </NavCollapsible>
            ) : (
              <Tooltip label={item.label} disabled={!collapsed}>
                {navLeafLink(item, onNavigate)}
              </Tooltip>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  const label = `Switch to ${next} mode`
  return (
    <Tooltip label={label} side="bottom">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        onClick={() => setTheme(next)}
        className="text-rd-muted hover:text-rd-text"
      >
        {theme === 'dark' ? (
          <SunIcon size={16} aria-hidden />
        ) : (
          <MoonIcon size={16} aria-hidden />
        )}
      </Button>
    </Tooltip>
  )
}

function UserMenu() {
  const navigate = useNavigate()
  return (
    <Menu
      align="start"
      trigger={
        <button
          type="button"
          aria-label={`${demoUser.name} account menu`}
          className="flex h-12 w-full items-center gap-2 overflow-hidden rounded-lg p-2 text-left transition-[padding,background-color] duration-200 group-data-[collapsed]:p-0 hover:bg-rd-active focus-visible:outline-2 focus-visible:outline-rd-accent"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-rd-accent text-sm font-semibold text-white">
            {demoUser.name.charAt(0)}
          </span>
          <span className={cn('flex min-w-0 flex-1 flex-col', fade)}>
            <span className="truncate text-sm font-medium text-rd-text">
              {demoUser.name}
            </span>
            <span className="truncate text-xs text-rd-muted">
              {demoUser.email}
            </span>
          </span>
          <ArrowsVerticalIcon
            size={16}
            className={cn('shrink-0 text-rd-muted', fade)}
            aria-hidden
          />
        </button>
      }
    >
      <MenuLabel>{demoUser.email}</MenuLabel>
      <MenuSeparator />
      <MenuItem onClick={() => void navigate({ to: '/sign-in' })}>
        <SignOutIcon size={16} aria-hidden />
        Sign out
      </MenuItem>
    </Menu>
  )
}

/** Sidebar content; docked (optionally collapsed to icons) on desktop, inside a Sheet on mobile. */
export function AppSidebar({
  collapsed = false,
  onNavigate,
  className,
}: {
  /** Icon-only rail. */
  collapsed?: boolean
  /** Called after a link is followed (closes the mobile sheet). */
  onNavigate?: () => void
  className?: string
}) {
  return (
    <nav
      aria-label="Main"
      data-collapsed={collapsed ? '' : undefined}
      className={cn(
        'group flex h-full w-full flex-col gap-2 overflow-x-hidden overflow-y-auto bg-rd-sidebar p-2',
        className,
      )}
    >
      <div className="flex h-12 items-center justify-between gap-2 pl-2 transition-[padding] duration-200 group-data-[collapsed]:pl-0">
        <Link
          to="/dashboard"
          onClick={onNavigate}
          className="truncate text-sm leading-tight font-medium text-rd-text group-data-[collapsed]:hidden"
        >
          Raipod
        </Link>
        <ThemeToggle />
      </div>
      <Tooltip label={`Balance ${demoUser.balance}`} disabled={!collapsed}>
        <Link
          to="/billing"
          onClick={onNavigate}
          className="flex h-10 shrink-0 items-center justify-between gap-2 overflow-hidden rounded-lg border border-rd-border bg-rd-bg px-3 text-sm transition-[padding] duration-200 group-data-[collapsed]:px-[7px]"
        >
          <span className="flex items-center gap-2 text-rd-muted">
            <WalletIcon size={16} className="shrink-0" aria-hidden />
            <span className={fade}>Balance</span>
          </span>
          <span className={cn('font-medium text-rd-text', fade)}>
            {demoUser.balance}
          </span>
        </Link>
      </Tooltip>
      <div className="pt-2">
        <NavGroup
          label="Platform"
          items={platformNav}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
      </div>
      <div className="pt-4">
        <NavGroup
          label="Settings"
          items={settingsNav}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
      </div>
      <div className="flex-1" />
      <UserMenu />
    </nav>
  )
}
