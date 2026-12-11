import type { Tone } from '#/components/status-badge'

/** Demo data only: there is no containers endpoint yet. */

export const containerStatuses = ['active', 'inactive', 'pending'] as const
export type ContainerStatus = (typeof containerStatuses)[number]

export const containerPlans = [
  'Monthly',
  'Basic',
  'Standard',
  'Premium',
] as const
export type ContainerPlan = (typeof containerPlans)[number]

export const statusMeta: Record<
  ContainerStatus,
  { label: string; runtime: string; tone: Tone }
> = {
  active: { label: 'Active', runtime: 'Running', tone: 'ok' },
  inactive: { label: 'Inactive', runtime: 'Stopped', tone: 'err' },
  pending: { label: 'Pending', runtime: 'Starting', tone: 'warn' },
}

export interface ContainerMetrics {
  cpuPercent: number
  memoryUsed: string
  networkIn: string
  networkOut: string
  /** 0–100 points for the sparklines. */
  cpuSeries: ReadonlyArray<number>
  memorySeries: ReadonlyArray<number>
  networkInSeries: ReadonlyArray<number>
  networkOutSeries: ReadonlyArray<number>
}

export interface Container {
  /** URL id: the container name. */
  name: string
  /** Internal id shown in "Container Info". */
  containerId: string
  type: string
  status: ContainerStatus
  plan: ContainerPlan
  /** Monthly price in rupiah. */
  price: number
  autoRenew: boolean
  /** dd/mm/yyyy, as in the design. */
  expiry: string
  expiryNote: string
  region: string
  cpuCores: number
  memoryGb: number
  port: number
  restarts: number
  created: string
  uptime: string
  url: string
  env: ReadonlyArray<{ key: string; value: string }>
  metrics: ContainerMetrics
}

const series = {
  calm: [30, 34, 28, 36, 32, 40, 35, 38, 33, 42, 36, 30],
  busy: [40, 55, 48, 62, 58, 70, 64, 72, 60, 76, 68, 74],
  spiky: [20, 60, 25, 70, 30, 55, 35, 80, 28, 65, 40, 50],
  flat: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
} as const

const runningMetrics = (
  cpuPercent: number,
  memoryUsed: string,
  networkIn: string,
  networkOut: string,
): ContainerMetrics => ({
  cpuPercent,
  memoryUsed,
  networkIn,
  networkOut,
  cpuSeries: series.busy,
  memorySeries: series.calm,
  networkInSeries: series.spiky,
  networkOutSeries: series.calm,
})

const stoppedMetrics: ContainerMetrics = {
  cpuPercent: 0,
  memoryUsed: '0 MB',
  networkIn: '0 MB/s',
  networkOut: '0 MB/s',
  cpuSeries: series.flat,
  memorySeries: series.flat,
  networkInSeries: series.flat,
  networkOutSeries: series.flat,
}

export const containers: ReadonlyArray<Container> = [
  {
    name: 'saas-billing',
    containerId: 'cont-1201',
    type: 'n8n Basic',
    status: 'active',
    plan: 'Monthly',
    price: 15000,
    autoRenew: true,
    expiry: '02/03/2026',
    expiryNote: '16 days left',
    region: 'Jakarta',
    cpuCores: 1,
    memoryGb: 1,
    port: 5678,
    restarts: 1,
    created: '2026-01-02',
    uptime: 'Up 4 days',
    url: 'https://saas-billing.raipod.app',
    env: [
      { key: 'N8N_HOST', value: 'saas-billing.raipod.app' },
      { key: 'N8N_PORT', value: '5678' },
      { key: 'GENERIC_TIMEZONE', value: 'Asia/Jakarta' },
    ],
    metrics: runningMetrics(18, '384 MB', '0.6 MB/s', '0.3 MB/s'),
  },
  {
    name: 'wa-amm',
    containerId: 'cont-1202',
    type: 'WAHA Plus Cloud (512)',
    status: 'active',
    plan: 'Monthly',
    price: 35000,
    autoRenew: true,
    expiry: '13/11/2026',
    expiryNote: '272 days left',
    region: 'Jakarta',
    cpuCores: 1,
    memoryGb: 1,
    port: 3000,
    restarts: 0,
    created: '2025-11-13',
    uptime: 'Up 21 days',
    url: 'https://wa-amm.raipod.app',
    env: [
      { key: 'WHATSAPP_API_PORT', value: '3000' },
      { key: 'WHATSAPP_DEFAULT_ENGINE', value: 'WEBJS' },
    ],
    metrics: runningMetrics(12, '410 MB', '0.4 MB/s', '0.2 MB/s'),
  },
  {
    name: 'web-server-01',
    containerId: 'cont-1234',
    type: 'nginx:latest',
    status: 'active',
    plan: 'Basic',
    price: 25000,
    autoRenew: true,
    expiry: '15/06/2026',
    expiryNote: '120 days left',
    region: 'Jakarta',
    cpuCores: 2,
    memoryGb: 1,
    port: 3000,
    restarts: 0,
    created: '2026-02-10',
    uptime: 'Up 9 days',
    url: 'https://web-server-01.raipod.app',
    env: [
      { key: 'NODE_ENV', value: 'production' },
      { key: 'PORT', value: '3000' },
    ],
    metrics: runningMetrics(24, '512 MB', '1.2 MB/s', '0.8 MB/s'),
  },
  {
    name: 'db-redis',
    containerId: 'cont-1188',
    type: 'redis:alpine',
    status: 'inactive',
    plan: 'Standard',
    price: 45000,
    autoRenew: false,
    expiry: '01/02/2026',
    expiryNote: 'expired',
    region: 'Singapore',
    cpuCores: 1,
    memoryGb: 2,
    port: 6379,
    restarts: 3,
    created: '2025-08-01',
    uptime: 'Stopped',
    url: 'https://db-redis.raipod.app',
    env: [{ key: 'REDIS_ARGS', value: '--appendonly yes' }],
    metrics: stoppedMetrics,
  },
  {
    name: 'worker-node',
    containerId: 'cont-1240',
    type: 'node:18-alpine',
    status: 'pending',
    plan: 'Basic',
    price: 20000,
    autoRenew: false,
    expiry: '20/08/2026',
    expiryNote: '185 days left',
    region: 'Jakarta',
    cpuCores: 1,
    memoryGb: 1,
    port: 8080,
    restarts: 0,
    created: '2026-02-16',
    uptime: 'Starting',
    url: 'https://worker-node.raipod.app',
    env: [
      { key: 'NODE_ENV', value: 'production' },
      { key: 'QUEUE_URL', value: 'amqp://queue-rabbitmq:5672' },
    ],
    metrics: stoppedMetrics,
  },
  {
    name: 'api-gateway',
    containerId: 'cont-1215',
    type: 'kong:latest',
    status: 'active',
    plan: 'Premium',
    price: 75000,
    autoRenew: true,
    expiry: '30/09/2026',
    expiryNote: '225 days left',
    region: 'Jakarta',
    cpuCores: 4,
    memoryGb: 4,
    port: 8000,
    restarts: 2,
    created: '2025-09-30',
    uptime: 'Up 32 days',
    url: 'https://api-gateway.raipod.app',
    env: [
      { key: 'KONG_DATABASE', value: 'off' },
      { key: 'KONG_PROXY_LISTEN', value: '0.0.0.0:8000' },
    ],
    metrics: runningMetrics(41, '1.6 GB', '3.4 MB/s', '2.9 MB/s'),
  },
  {
    name: 'cache-memcached',
    containerId: 'cont-1222',
    type: 'memcached:alpine',
    status: 'active',
    plan: 'Basic',
    price: 15000,
    autoRenew: true,
    expiry: '10/04/2026',
    expiryNote: '54 days left',
    region: 'Singapore',
    cpuCores: 1,
    memoryGb: 1,
    port: 11211,
    restarts: 0,
    created: '2026-01-10',
    uptime: 'Up 12 days',
    url: 'https://cache-memcached.raipod.app',
    env: [{ key: 'MEMCACHED_MEMORY', value: '512' }],
    metrics: runningMetrics(9, '220 MB', '0.9 MB/s', '0.9 MB/s'),
  },
  {
    name: 'queue-rabbitmq',
    containerId: 'cont-1170',
    type: 'rabbitmq:3-management',
    status: 'inactive',
    plan: 'Standard',
    price: 55000,
    autoRenew: false,
    expiry: '05/01/2026',
    expiryNote: 'expired',
    region: 'Jakarta',
    cpuCores: 2,
    memoryGb: 2,
    port: 5672,
    restarts: 5,
    created: '2025-07-05',
    uptime: 'Stopped',
    url: 'https://queue-rabbitmq.raipod.app',
    env: [{ key: 'RABBITMQ_DEFAULT_USER', value: 'raipod' }],
    metrics: stoppedMetrics,
  },
]

export function findContainer(name: string): Container | undefined {
  return containers.find((container) => container.name === name)
}

const rupiah = new Intl.NumberFormat('id-ID')

/** "Rp 15.000", matching the design. */
export function formatRupiah(amount: number): string {
  return `Rp ${rupiah.format(amount)}`
}
