/** Static demo data for the database screens (no backend endpoint yet). */

export const databaseStatuses = ['Running', 'Stopped'] as const
export type DatabaseStatus = (typeof databaseStatuses)[number]

export interface DatabaseMetric {
  label: string
  value: string
  sub: string
  /** Sparkline points, 0–100. */
  points: ReadonlyArray<number>
}

export interface Database {
  name: string
  type: string
  region: string
  storage: string
  status: DatabaseStatus
  autoRenew: boolean
  createdAt: string
  plan: string
  cpu: string
  memory: string
  port: number
  username: string
  database: string
  password: string
  scheme: string
  metrics: ReadonlyArray<DatabaseMetric>
}

function metrics(
  cpu: number,
  memory: [number, number],
  storage: [string, string],
  connections: [number, number],
): ReadonlyArray<DatabaseMetric> {
  return [
    {
      label: 'CPU USAGE',
      value: `${cpu}%`,
      sub: 'of 100%',
      points: [20, 34, 26, 40, 32, 48, 38, 30, 44, 36, 28, cpu],
    },
    {
      label: 'MEMORY',
      value: `${memory[0]} MB`,
      sub: `of ${memory[1]} MB`,
      points: [52, 58, 55, 62, 60, 66, 64, 70, 66, 68, 65, 66],
    },
    {
      label: 'STORAGE',
      value: storage[0],
      sub: `of ${storage[1]}`,
      points: [10, 12, 14, 15, 18, 20, 22, 24, 26, 28, 30, 32],
    },
    {
      label: 'CONNECTIONS',
      value: String(connections[0]),
      sub: `of ${connections[1]}`,
      points: [4, 10, 6, 14, 8, 12, 18, 10, 6, 12, 9, connections[0]],
    },
  ]
}

export const databases: ReadonlyArray<Database> = [
  {
    name: 'prod-mysql',
    type: 'MySQL 8.0',
    region: 'us-east-1',
    storage: '10 GB',
    status: 'Running',
    autoRenew: true,
    createdAt: '2026-01-14',
    plan: 'Dedicated – Medium',
    cpu: '2 cores',
    memory: '2 GB RAM',
    port: 3306,
    username: 'admin',
    database: 'app',
    password: 'S3cr3tP@ssw0rd!',
    scheme: 'mysql',
    metrics: metrics(12, [680, 1024], ['3.2 GB', '10 GB'], [8, 100]),
  },
  {
    name: 'staging-pg',
    type: 'PostgreSQL 15',
    region: 'eu-central-1',
    storage: '5 GB',
    status: 'Stopped',
    autoRenew: false,
    createdAt: '2026-02-09',
    plan: 'Shared',
    cpu: '1 core',
    memory: '1 GB RAM',
    port: 5432,
    username: 'superuser',
    database: 'postgres',
    password: 'St4g1ng!Pass',
    scheme: 'postgresql',
    metrics: metrics(0, [0, 1024], ['1.1 GB', '5 GB'], [0, 50]),
  },
  {
    name: 'cache-redis',
    type: 'Redis 7.0',
    region: 'ap-southeast-1',
    storage: '1 GB',
    status: 'Running',
    autoRenew: true,
    createdAt: '2026-03-02',
    plan: 'Shared',
    cpu: '1 core',
    memory: '512 MB RAM',
    port: 6379,
    username: 'default',
    database: '0',
    password: 'r3d1s-C4che',
    scheme: 'redis',
    metrics: metrics(6, [210, 512], ['0.2 GB', '1 GB'], [24, 100]),
  },
  {
    name: 'analytics-db',
    type: 'PostgreSQL 14',
    region: 'us-west-2',
    storage: '50 GB',
    status: 'Running',
    autoRenew: true,
    createdAt: '2025-11-21',
    plan: 'Dedicated – Large',
    cpu: '4 cores',
    memory: '8 GB RAM',
    port: 5432,
    username: 'analyst',
    database: 'warehouse',
    password: 'An4lyt1cs#2025',
    scheme: 'postgresql',
    metrics: metrics(38, [5120, 8192], ['31.4 GB', '50 GB'], [42, 200]),
  },
  {
    name: 'logs-mongodb',
    type: 'MongoDB 6.0',
    region: 'eu-west-1',
    storage: '100 GB',
    status: 'Running',
    autoRenew: true,
    createdAt: '2025-09-30',
    plan: 'Dedicated – Large',
    cpu: '4 cores',
    memory: '8 GB RAM',
    port: 27017,
    username: 'logger',
    database: 'logs',
    password: 'M0ng0-L0gs!',
    scheme: 'mongodb',
    metrics: metrics(21, [3900, 8192], ['64.8 GB', '100 GB'], [16, 200]),
  },
  {
    name: 'session-store',
    type: 'Redis 7.0',
    region: 'ap-northeast-1',
    storage: '512 MB',
    status: 'Stopped',
    autoRenew: false,
    createdAt: '2026-04-18',
    plan: 'Shared',
    cpu: '1 core',
    memory: '256 MB RAM',
    port: 6379,
    username: 'default',
    database: '0',
    password: 'S3ss10n$tore',
    scheme: 'redis',
    metrics: metrics(0, [0, 256], ['0.1 GB', '512 MB'], [0, 50]),
  },
]

export const databaseRegions: ReadonlyArray<string> = [
  ...new Set(databases.map((db) => db.region)),
]

export function findDatabase(name: string): Database | undefined {
  return databases.find((db) => db.name === name)
}

export function databaseHost(db: Database): string {
  return `${db.name}.db.raipod.com`
}

export function connectionUrl(db: Database, password: string): string {
  return `${db.scheme}://${db.username}:${password}@${databaseHost(db)}:${db.port}/${db.database}`
}

/* ---- Create form choices ---- */

export const engines = [
  { value: 'postgresql', label: 'PostgreSQL', version: 'v16' },
  { value: 'mariadb', label: 'MariaDB', version: 'v11' },
  { value: 'mysql', label: 'MySQL', version: 'v8.0' },
] as const
export type Engine = (typeof engines)[number]['value']

export const createRegions = [
  { value: 'jakarta', label: 'Jakarta', country: 'Indonesia', latency: '~5ms' },
  {
    value: 'singapore',
    label: 'Singapore',
    country: 'Singapore',
    latency: '~25ms',
  },
] as const
export type CreateRegion = (typeof createRegions)[number]['value']

export const instanceTypes = [
  {
    value: 'shared',
    label: 'Shared',
    description:
      'Shared CPU and memory resources. Cost-effective for dev and small workloads.',
  },
  {
    value: 'dedicated',
    label: 'Dedicated',
    description:
      'Dedicated CPU and memory. Ideal for production workloads requiring consistent performance.',
  },
] as const
export type InstanceType = (typeof instanceTypes)[number]['value']

export const storageMin = 1
export const storageMax = 10
export const storagePresets = [1, 2, 5, 10] as const
/** IDR per GB per month. */
export const storagePricePerGb = 5000

export function formatRupiah(amount: number): string {
  return `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`
}
