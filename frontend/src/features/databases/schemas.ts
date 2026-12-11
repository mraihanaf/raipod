import { z } from 'zod'
import { databaseStatuses, storageMax, storageMin } from './data'

/** URL state for the database list: filters + pagination. */
export const databaseListSearchSchema = z.object({
  q: z.string().default('').catch(''),
  status: z.array(z.enum(databaseStatuses)).default([]).catch([]),
  region: z.array(z.string()).default([]).catch([]),
  page: z.number().int().min(1).default(1).catch(1),
  pageSize: z.enum(['10', '20', '50']).default('10').catch('10'),
})
export type DatabaseListSearch = z.infer<typeof databaseListSearchSchema>

/** Defaults are stripped from the URL so `/databases` stays clean. */
export const databaseListSearchDefaults: DatabaseListSearch = {
  q: '',
  status: [],
  region: [],
  page: 1,
  pageSize: '10',
}

export const databaseTabs = [
  'connection',
  'monitoring',
  'backups',
  'security',
  'settings',
] as const
export type DatabaseTab = (typeof databaseTabs)[number]

export const databaseDetailSearchSchema = z.object({
  tab: z.enum(databaseTabs).default('connection').catch('connection'),
})

export const databaseDetailSearchDefaults = { tab: 'connection' } as const

/** UI-only: no database endpoint yet, so these are demo validations. */
export const createDatabaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .regex(
      /^[a-z0-9_-]+$/,
      'Only lowercase letters, numbers, hyphens, and underscores are allowed',
    ),
  engine: z.enum(['postgresql', 'mariadb', 'mysql']),
  region: z.enum(['jakarta', 'singapore']),
  instanceType: z.enum(['shared', 'dedicated']),
  storageGb: z.number().int().min(storageMin).max(storageMax),
})
export type CreateDatabaseValues = z.infer<typeof createDatabaseSchema>
