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
  /** For items with children: whether the group starts expanded. */
  defaultOpen?: boolean
}

export const platformNav: ReadonlyArray<NavItem> = [
  { label: 'Dashboard', to: '/dashboard', icon: SquaresFourIcon },
  { label: 'AI', to: '/ai', icon: SparkleIcon },
  {
    label: 'Containers',
    to: '/containers',
    icon: CubeIcon,
    defaultOpen: true,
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
  {
    label: 'Setting',
    to: '/settings',
    icon: GearIcon,
    children: [
      { label: 'Profile', to: '/settings/profile' },
      { label: 'Account', to: '/settings/account' },
      { label: 'Appearance', to: '/settings/appearance' },
      { label: 'Notifications', to: '/settings/notifications' },
      { label: 'Display', to: '/settings/display' },
    ],
  },
  { label: 'Support', to: '/support', icon: LifebuoyIcon },
]

export const demoUser = {
  name: 'Demo User',
  email: 'demo@raipod.com',
  balance: 'IDR 9.000',
} as const
