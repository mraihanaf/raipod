import {
  CubeIcon,
  DatabaseIcon,
  GlobeIcon,
  HardDrivesIcon,
} from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'

const features = [
  { icon: CubeIcon, title: 'Containers', desc: 'Deploy and manage your apps' },
  {
    icon: HardDrivesIcon,
    title: 'VPS',
    desc: 'Virtual servers for heavier workloads',
  },
  {
    icon: DatabaseIcon,
    title: 'Databases',
    desc: 'Managed MySQL, PostgreSQL and Redis',
  },
  {
    icon: GlobeIcon,
    title: 'Domains',
    desc: 'Register and manage your domains',
  },
] as const

/** Split auth screen: form panel + brand panel (brand panel hidden below lg). */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh bg-rd-bg text-rd-text">
      <div className="flex flex-1 flex-col p-6 sm:p-12">
        <Link to="/sign-in" className="text-lg font-semibold">
          Raipod
        </Link>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[360px]">{children}</div>
        </div>
      </div>
      <aside className="hidden w-[560px] shrink-0 flex-col justify-center bg-rd-sidebar p-12 lg:flex">
        <div className="flex flex-col gap-7">
          <p className="max-w-[440px] text-[32px] leading-[1.2] font-semibold">
            Containers, VPS and databases in one place.
          </p>
          <ul className="flex flex-col gap-5">
            {features.map(({ icon: Icon, title, desc }) => (
              <li key={title} className="flex gap-3">
                <Icon size={18} className="mt-0.5 shrink-0" aria-hidden />
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">{title}</span>
                  <span className="text-xs text-rd-muted">{desc}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  )
}

export function AuthHeading({
  title,
  subtitle,
}: {
  title: string
  subtitle: string
}) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <h1 className="text-2xl leading-tight font-semibold">{title}</h1>
      <p className="text-sm text-rd-muted">{subtitle}</p>
    </div>
  )
}

export function OrDivider() {
  return (
    <div className="flex items-center gap-3" aria-hidden>
      <span className="h-px flex-1 bg-rd-border" />
      <span className="text-xs text-rd-muted">or</span>
      <span className="h-px flex-1 bg-rd-border" />
    </div>
  )
}

export function LegalLinks() {
  return (
    <p className="flex items-center justify-center gap-2 text-xs text-rd-muted">
      <a href="#terms" className="hover:text-rd-text">
        Terms of Use
      </a>
      <span aria-hidden>・</span>
      <a href="#privacy" className="hover:text-rd-text">
        Privacy Policy
      </a>
    </p>
  )
}
