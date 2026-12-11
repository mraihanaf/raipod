import type { Tone } from '#/components/status-badge'

export interface ServiceRow {
  name: string
  meta: string
  status: string
  tone: Tone
  /** Shows a spinner next to the status (pending work). */
  pending?: boolean
}

export interface ServiceSummary {
  title: string
  description: string
  to: '/containers' | '/vps' | '/databases' | '/domains'
  rows: ReadonlyArray<ServiceRow>
}

export const services: ReadonlyArray<ServiceSummary> = [
  {
    title: 'Containers',
    description: '4 of 6 healthy',
    to: '/containers',
    rows: [
      { name: 'container-1', meta: 'n8n Basic', status: 'Healthy', tone: 'ok' },
      {
        name: 'container-2',
        meta: 'minio:latest',
        status: 'Healthy',
        tone: 'ok',
      },
      {
        name: 'web-server-01',
        meta: 'nginx:latest',
        status: 'Healthy',
        tone: 'ok',
      },
      {
        name: 'db-redis',
        meta: 'redis:alpine',
        status: 'Unhealthy',
        tone: 'err',
      },
    ],
  },
  {
    title: 'VPS',
    description: '4 of 6 healthy',
    to: '/vps',
    rows: [
      {
        name: 'prod-web-01',
        meta: '192.168.1.10 · us-east-1',
        status: 'Healthy',
        tone: 'ok',
      },
      {
        name: 'staging-app',
        meta: '192.168.1.12 · ap-southeast-1',
        status: 'Healthy',
        tone: 'ok',
      },
      {
        name: 'api-gateway',
        meta: '192.168.1.13 · us-west-2',
        status: 'Healthy',
        tone: 'ok',
      },
      {
        name: 'dev-db-01',
        meta: '192.168.1.11 · eu-central-1',
        status: 'Stopped',
        tone: 'err',
      },
    ],
  },
  {
    title: 'Databases',
    description: '4 of 6 healthy',
    to: '/databases',
    rows: [
      {
        name: 'prod-mysql',
        meta: 'MySQL 8.0 · 10 GB',
        status: 'Healthy',
        tone: 'ok',
      },
      {
        name: 'cache-redis',
        meta: 'Redis 7.0 · 1 GB',
        status: 'Healthy',
        tone: 'ok',
      },
      {
        name: 'analytics-db',
        meta: 'PostgreSQL 14 · 50 GB',
        status: 'Healthy',
        tone: 'ok',
      },
      {
        name: 'staging-pg',
        meta: 'PostgreSQL 15 · 5 GB',
        status: 'Stopped',
        tone: 'err',
      },
    ],
  },
]

export const needsAttention: ReadonlyArray<ServiceRow> = [
  {
    name: 'myproject.com',
    meta: 'Domain · expired 2024-01-10',
    status: 'Expired',
    tone: 'err',
  },
  {
    name: 'db-redis',
    meta: 'Container · expired 01/02/2026',
    status: 'Unhealthy',
    tone: 'err',
  },
  {
    name: 'worker-node',
    meta: 'Container · pending',
    status: 'Pending',
    tone: 'warn',
    pending: true,
  },
  {
    name: 'cool-app.net',
    meta: 'Domain · pending',
    status: 'Pending',
    tone: 'warn',
    pending: true,
  },
]
