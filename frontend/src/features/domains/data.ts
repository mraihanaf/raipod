import type { Tone } from '#/components/status-badge'

/** Static demo data: there is no domains endpoint yet. */

export const domainStatuses = ['active', 'expired', 'pending'] as const
export type DomainStatus = (typeof domainStatuses)[number]

export const domainStatusMeta: Record<
  DomainStatus,
  { label: string; tone: Tone }
> = {
  active: { label: 'Active', tone: 'ok' },
  expired: { label: 'Expired', tone: 'err' },
  pending: { label: 'Pending', tone: 'warn' },
}

export interface Domain {
  name: string
  status: DomainStatus
  expires: string
  daysLeft: number
  autoRenew: boolean
  locked: boolean
  sslActive: boolean
}

export const domains: ReadonlyArray<Domain> = [
  {
    name: 'raipod.id',
    status: 'active',
    expires: '2025-02-14',
    daysLeft: 65,
    autoRenew: true,
    locked: true,
    sslActive: true,
  },
  {
    name: 'myproject.com',
    status: 'expired',
    expires: '2024-01-10',
    daysLeft: 0,
    autoRenew: false,
    locked: false,
    sslActive: false,
  },
  {
    name: 'cool-app.net',
    status: 'pending',
    expires: '2025-05-20',
    daysLeft: 160,
    autoRenew: false,
    locked: false,
    sslActive: false,
  },
  {
    name: 'awesomeapp.io',
    status: 'active',
    expires: '2025-08-15',
    daysLeft: 247,
    autoRenew: true,
    locked: true,
    sslActive: true,
  },
  {
    name: 'testwebsite.org',
    status: 'expired',
    expires: '2024-03-01',
    daysLeft: 0,
    autoRenew: false,
    locked: false,
    sslActive: false,
  },
  {
    name: 'superumo.id',
    status: 'active',
    expires: '2027-02-09',
    daysLeft: 60,
    autoRenew: true,
    locked: true,
    sslActive: true,
  },
]

export function findDomain(name: string): Domain | undefined {
  return domains.find((domain) => domain.name === name)
}

export const dnsRecordTypes = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS'] as const
export type DnsRecordType = (typeof dnsRecordTypes)[number]

export interface DnsRecord {
  id: string
  type: DnsRecordType
  name: string
  value: string
  ttl: string
}

/** The seven records from the design, rewritten for the given domain. */
export function demoDnsRecords(domain: string): Array<DnsRecord> {
  return [
    { id: '1', type: 'A', name: '@', value: '103.12.34.56', ttl: 'Auto' },
    { id: '2', type: 'A', name: 'www', value: '103.12.34.56', ttl: 'Auto' },
    {
      id: '3',
      type: 'CNAME',
      name: 'blog',
      value: `blog.${domain}`,
      ttl: 'Auto',
    },
    { id: '4', type: 'MX', name: '@', value: 'mail.example.com', ttl: '3600' },
    {
      id: '5',
      type: 'TXT',
      name: '@',
      value: 'v=spf1 include:_spf.google.com ~all',
      ttl: '3600',
    },
    { id: '6', type: 'NS', name: '@', value: `ns1.${domain}`, ttl: '86400' },
    { id: '7', type: 'NS', name: '@', value: `ns2.${domain}`, ttl: '86400' },
  ]
}

export const domainTabs = ['dns', 'nameservers', 'ssl', 'settings'] as const
export type DomainTab = (typeof domainTabs)[number]

/** Extensions offered after a search on the register page (yearly price, IDR). */
export const tldOffers: ReadonlyArray<{ tld: string; price: number }> = [
  { tld: '.com', price: 165000 },
  { tld: '.id', price: 220000 },
  { tld: '.net', price: 185000 },
  { tld: '.io', price: 650000 },
]

export function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`
}
