import { useState } from 'react'
import type { ReactNode } from 'react'
import { Sheet } from '#/components/ui'
import { cn } from '#/lib/cn'
import { AppSidebar } from './app-sidebar'
import { Topbar } from './topbar'

const desktopQuery = '(min-width: 1024px)'

/**
 * Sidebar + inset main panel. On lg+ the sidebar is docked and the toggle
 * collapses it; below lg it lives in an off-canvas sheet.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const toggle = () => {
    if (window.matchMedia(desktopQuery).matches) setCollapsed((c) => !c)
    else setMobileOpen((o) => !o)
  }

  return (
    <div className="flex min-h-dvh bg-rd-sidebar text-rd-text">
      <div
        className={cn(
          'sticky top-0 hidden h-dvh shrink-0 lg:block',
          collapsed && 'lg:hidden',
        )}
      >
        <AppSidebar />
      </div>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen} title="Navigation">
        <AppSidebar
          onNavigate={() => setMobileOpen(false)}
          className="w-full"
        />
      </Sheet>
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col lg:py-2 lg:pr-2',
          collapsed && 'lg:pl-2',
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col bg-rd-bg lg:rounded-xl lg:border lg:border-rd-border">
          <Topbar onToggleSidebar={toggle} />
          <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 pt-2 pb-6 sm:px-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
