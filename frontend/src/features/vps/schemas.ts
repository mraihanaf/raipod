import { z } from 'zod'
import { osIds, regionIds, vpsStatuses, vpsTabs } from './data'

/** URL state for the VPS list: filter text, status filter and paging. */
export const vpsListSearchSchema = z.object({
  q: z.string().default(''),
  status: z.array(z.enum(vpsStatuses)).default([]),
  page: z.number().int().min(1).default(1),
  pageSize: z.enum(['10', '20', '50']).default('10'),
})

export type VpsListSearch = z.infer<typeof vpsListSearchSchema>

/** URL state for the VPS details page: the selected tab. */
export const vpsDetailSearchSchema = z.object({
  tab: z.enum(vpsTabs).default('access'),
})

/** UI-only: there is no VPS endpoint yet, so these are demo validations. */
export const createVpsSchema = z.object({
  name: z.string().trim().min(3, 'Name must be at least 3 characters'),
  region: z.enum(regionIds),
  os: z.enum(osIds),
  planId: z.string().min(1, 'Select a server plan'),
})

export type CreateVpsValues = z.infer<typeof createVpsSchema>
