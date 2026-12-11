import {
  CreditCardIcon,
  CubeIcon,
  DatabaseIcon,
  GearIcon,
  GlobeIcon,
  HardDrivesIcon,
  LifebuoyIcon,
  SparkleIcon,
  SquaresFourIcon,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import type { LinkProps } from '@tanstack/react-router'

export interface NavLeaf {
  label: string
  to: NonNullable<LinkProps['to']>
}

export interface NavItem extends NavLeaf {
  icon: Icon
  /** Nested links shown under the item (Containers → Overview/Images/Volumes). */
  children?: ReadonlyArray<NavLeaf>
  /** Shows a caret-right: the item opens a section with its own sub-nav. */
  section?: boolean
}

export const platformNav: ReadonlyArray<NavItem> = [
  { label: 'Dashboard', to: '/dashboard', icon: SquaresFourIcon },
  { label: 'AI', to: '/ai', icon: SparkleIcon },
  {
    label: 'Containers',
    to: '/containers',
    icon: CubeIcon,
    children: [
      { label: 'Overview', to: '/containers' },
      { label: 'Images', to: '/containers/images' },
      { label: 'Volumes', to: '/containers/volumes' },
    ],
  },
  { label: 'VPS', to: '/vps', icon: HardDrivesIcon },
  { label: 'Domain', to: '/domains', icon: GlobeIcon },
  { label: 'Database', to: '/databases', icon: DatabaseIcon },
]

export const settingsNav: ReadonlyArray<NavItem> = [
  { label: 'Billing', to: '/billing', icon: CreditCardIcon },
  { label: 'Setting', to: '/settings', icon: GearIcon, section: true },
  { label: 'Support', to: '/support', icon: LifebuoyIcon },
]

export const demoUser = {
  name: 'Demo User',
  email: 'demo@raipod.com',
  balance: 'IDR 9.000',
} as const
