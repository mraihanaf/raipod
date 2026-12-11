import type { Tone } from '#/components/status-badge'

/** Static demo data: there is no VPS endpoint yet. */

export const vpsStatuses = ['running', 'stopped'] as const
export type VpsStatus = (typeof vpsStatuses)[number]

export const vpsStatusMeta: Record<VpsStatus, { label: string; tone: Tone }> = {
  running: { label: 'Running', tone: 'ok' },
  stopped: { label: 'Stopped', tone: 'err' },
}

export interface Vps {
  name: string
  ip: string
  os: string
  region: string
  status: VpsStatus
  created: string
  autoRenew: boolean
  username: string
  password: string
}

export const servers: ReadonlyArray<Vps> = [
  {
    name: 'prod-web-01',
    ip: '192.168.1.10',
    os: 'Ubuntu 22.04 LTS',
    region: 'us-east-1',
    status: 'running',
    created: '2024-01-15',
    autoRenew: true,
    username: 'root',
    password: 'q7Vt-29xLm-Pz4k',
  },
  {
    name: 'dev-db-01',
    ip: '192.168.1.11',
    os: 'Debian 12',
    region: 'eu-central-1',
    status: 'stopped',
    created: '2024-02-10',
    autoRenew: false,
    username: 'root',
    password: 'Hn3w-81bQe-Ka9s',
  },
  {
    name: 'staging-app',
    ip: '192.168.1.12',
    os: 'Ubuntu 20.04 LTS',
    region: 'ap-southeast-1',
    status: 'running',
    created: '2024-02-01',
    autoRenew: true,
    username: 'root',
    password: 'Zr6p-40cYd-Mw2j',
  },
  {
    name: 'api-gateway',
    ip: '192.168.1.13',
    os: 'CentOS 8',
    region: 'us-west-2',
    status: 'running',
    created: '2024-01-20',
    autoRenew: true,
    username: 'root',
    password: 'Bt8m-63fGu-Lx5n',
  },
  {
    name: 'cache-server',
    ip: '192.168.1.14',
    os: 'Ubuntu 22.04 LTS',
    region: 'eu-west-1',
    status: 'stopped',
    created: '2024-02-05',
    autoRenew: false,
    username: 'root',
    password: 'Wk1s-07hRa-Ec3v',
  },
  {
    name: 'monitoring',
    ip: '192.168.1.15',
    os: 'Debian 11',
    region: 'ap-northeast-1',
    status: 'running',
    created: '2024-01-25',
    autoRenew: true,
    username: 'root',
    password: 'Pf4y-52nTi-Dq8b',
  },
  {
    name: 'my-vps',
    ip: '43.157.204.137',
    os: 'Ubuntu Server 24.04 LTS 64bit',
    region: 'Singapore',
    status: 'running',
    created: '2026-02-09',
    autoRenew: true,
    username: 'root',
    password: 'Gx2c-95kVo-Hs7r',
  },
]

export function findServer(name: string): Vps | undefined {
  return servers.find((server) => server.name === name)
}

export const vpsTabs = [
  'access',
  'usage',
  'firewall',
  'renew',
  'upgrade',
  'configuration',
] as const
export type VpsTab = (typeof vpsTabs)[number]

export const regions = [
  { value: 'singapore', label: 'Singapore', country: 'Singapore' },
  { value: 'jakarta', label: 'Jakarta', country: 'Indonesia' },
] as const
export type RegionId = (typeof regions)[number]['value']
export const regionIds = regions.map((r) => r.value) as [
  RegionId,
  ...Array<RegionId>,
]

export const operatingSystems = [
  { value: 'ubuntu-24.04', label: 'Ubuntu Server 24.04 LTS 64bit' },
  { value: 'ubuntu-22.04', label: 'Ubuntu Server 22.04 LTS 64bit' },
  { value: 'debian-12', label: 'Debian 12 64bit' },
  { value: 'centos-9', label: 'CentOS Stream 9 64bit' },
] as const
export type OsId = (typeof operatingSystems)[number]['value']
export const osIds = operatingSystems.map((o) => o.value) as [
  OsId,
  ...Array<OsId>,
]

export interface Plan {
  id: string
  provider: string
  cpu: string
  ram: string
  storage: string
  egress: string
  /** Monthly price in IDR. */
  price: number
}

export const plans: ReadonlyArray<Plan> = [
  {
    id: 'tc-2-2-40',
    provider: 'Tencent',
    cpu: '2 vCPU',
    ram: '2 GB',
    storage: '40 GB',
    egress: '512 GB (20 Mbps)',
    price: 60000,
  },
  {
    id: 'tc-2-2-50',
    provider: 'Tencent',
    cpu: '2 vCPU',
    ram: '2 GB',
    storage: '50 GB',
    egress: '1.02 TB (30 Mbps)',
    price: 75000,
  },
  {
    id: 'tc-2-4-60',
    provider: 'Tencent',
    cpu: '2 vCPU',
    ram: '4 GB',
    storage: '60 GB',
    egress: '1.54 TB (30 Mbps)',
    price: 90000,
  },
  {
    id: 'tc-2-4-70',
    provider: 'Tencent',
    cpu: '2 vCPU',
    ram: '4 GB',
    storage: '70 GB',
    egress: '2.05 TB (30 Mbps)',
    price: 125000,
  },
  {
    id: 'tc-2-8-80',
    provider: 'Tencent',
    cpu: '2 vCPU',
    ram: '8 GB',
    storage: '80 GB',
    egress: '2.56 TB (30 Mbps)',
    price: 150000,
  },
  {
    id: 'tc-2-8-100',
    provider: 'Tencent',
    cpu: '2 vCPU',
    ram: '8 GB',
    storage: '100 GB',
    egress: '3.07 TB (30 Mbps)',
    price: 185000,
  },
]

export function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`
}
