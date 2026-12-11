import {
  BellIcon,
  CaretRightIcon,
  MagnifyingGlassIcon,
  SidebarSimpleIcon,
} from '@phosphor-icons/react'
import { Link, useMatches } from '@tanstack/react-router'
import { Fragment } from 'react'
import { Button } from '#/components/ui'

function Breadcrumbs() {
  const crumbs = useMatches({
    select: (matches) =>
      [...matches].reverse().find((m) => m.staticData.crumbs !== undefined)
        ?.staticData.crumbs ?? [],
  })
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-3 text-sm">
        {crumbs.map((crumb, i) => {
          const last = i === crumbs.length - 1
          return (
            <Fragment key={crumb.label}>
              {i > 0 ? (
                <CaretRightIcon
                  size={12}
                  className="hidden shrink-0 text-rd-muted sm:block"
                  aria-hidden
                />
              ) : null}
              <li
                className={
                  last
                    ? 'truncate text-rd-text'
                    : 'hidden truncate text-rd-muted sm:block'
                }
                aria-current={last ? 'page' : undefined}
              >
                {crumb.to && !last ? (
                  <Link to={crumb.to} className="hover:text-rd-text">
                    {crumb.label}
                  </Link>
                ) : (
                  crumb.label
                )}
              </li>
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}

export function Topbar({ onToggleSidebar }: { onToggleSidebar: () => void }) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 px-4">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Toggle sidebar"
          onClick={onToggleSidebar}
          className="-ml-1"
        >
          <SidebarSimpleIcon size={18} aria-hidden />
        </Button>
        <span aria-hidden className="h-4 w-px bg-rd-border" />
        <Breadcrumbs />
      </div>
      <div className="flex items-center gap-3">
        <label className="hidden h-9 w-[260px] items-center gap-2 rounded-lg border border-rd-border bg-rd-card px-3 md:flex">
          <MagnifyingGlassIcon
            size={16}
            className="text-rd-muted"
            aria-hidden
          />
          <input
            type="search"
            placeholder="Search"
            aria-label="Search"
            className="min-w-0 flex-1 bg-transparent text-sm text-rd-text placeholder:text-rd-muted focus:outline-none"
          />
          <kbd className="font-sans text-xs text-rd-muted">⌘K</kbd>
        </label>
        <Button
          variant="outline"
          size="icon"
          aria-label="Search"
          className="bg-rd-card md:hidden"
        >
          <MagnifyingGlassIcon size={16} aria-hidden />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Notifications"
          className="bg-rd-card"
        >
          <BellIcon size={16} aria-hidden />
        </Button>
      </div>
    </header>
  )
}
