import { useState } from 'react'
import type { ReactNode } from 'react'
import { Sheet } from '#/components/ui'
import { cn } from '#/lib/cn'
import { AppSidebar } from './app-sidebar'
import { Topbar } from './topbar'

const desktopQuery = '(min-width: 1024px)'
const collapsedKey = 'raipod-sidebar-collapsed'

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(collapsedKey) === '1'
  } catch {
    return false
  }
}

/**
 * Sidebar + inset main panel. On lg+ the sidebar is docked and the toggle
 * animates it between full width and an icon rail; below lg it lives in an
 * off-canvas sheet.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const [mobileOpen, setMobileOpen] = useState(false)

  const toggle = () => {
    if (!window.matchMedia(desktopQuery).matches) {
      setMobileOpen((o) => !o)
      return
    }
    const next = !collapsed
    setCollapsed(next)
    try {
      localStorage.setItem(collapsedKey, next ? '1' : '0')
    } catch {
      // Storage unavailable: the choice just won't persist.
    }
  }

  return (
    <div className="flex min-h-dvh bg-rd-sidebar text-rd-text">
      <div
        className={cn(
          'sticky top-0 hidden h-dvh shrink-0 overflow-hidden transition-[width] duration-200 ease-out motion-reduce:transition-none lg:block',
          collapsed ? 'w-12' : 'w-64',
        )}
      >
        <AppSidebar collapsed={collapsed} />
      </div>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen} title="Navigation">
        <AppSidebar onNavigate={() => setMobileOpen(false)} />
      </Sheet>
      <div className="flex min-w-0 flex-1 flex-col lg:py-2 lg:pr-2">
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
