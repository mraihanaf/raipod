import { z } from 'zod'
import { dnsRecordTypes, domainStatuses, domainTabs } from './data'

/** URL state for the domain list: filter text, status filter and paging. */
export const domainListSearchSchema = z.object({
  q: z.string().default(''),
  status: z.array(z.enum(domainStatuses)).default([]),
  page: z.number().int().min(1).default(1),
  pageSize: z.enum(['10', '20', '50']).default('10'),
})

export type DomainListSearch = z.infer<typeof domainListSearchSchema>

/** URL state for the domain details page: the selected tab. */
export const domainDetailSearchSchema = z.object({
  tab: z.enum(domainTabs).default('dns'),
})

/** UI-only: there is no domains endpoint yet, so these are demo validations. */
export const domainSearchFormSchema = z.object({
  query: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i,
      'Use letters, numbers and hyphens only',
    ),
})

export const dnsRecordFormSchema = z.object({
  type: z.enum(dnsRecordTypes),
  name: z.string().trim().min(1, 'Name is required'),
  value: z.string().trim().min(1, 'Value is required'),
})

export type DnsRecordFormValues = z.infer<typeof dnsRecordFormSchema>
