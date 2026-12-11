import { z } from 'zod'
import { containerPlans, containerStatuses } from './data'
import type { Container } from './data'

/** URL state of the containers list (filters + pagination). */
export const containerListSearchSchema = z.object({
  q: z.string().default('').catch(''),
  status: z.array(z.enum(containerStatuses)).default([]).catch([]),
  plan: z.array(z.enum(containerPlans)).default([]).catch([]),
  page: z.number().int().min(1).default(1).catch(1),
  pageSize: z.literal([10, 20, 50]).default(10).catch(10),
})

export type ContainerListSearch = z.infer<typeof containerListSearchSchema>

export function filterContainers(
  rows: ReadonlyArray<Container>,
  search: Pick<ContainerListSearch, 'q' | 'status' | 'plan'>,
): ReadonlyArray<Container> {
  const q = search.q.trim().toLowerCase()
  return rows.filter(
    (row) =>
      (q === '' ||
        row.name.toLowerCase().includes(q) ||
        row.type.toLowerCase().includes(q)) &&
      (search.status.length === 0 || search.status.includes(row.status)) &&
      (search.plan.length === 0 || search.plan.includes(row.plan)),
  )
}

export const containerTabs = [
  'overview',
  'logs',
  'environment',
  'volumes',
  'network',
  'settings',
] as const
export type ContainerTab = (typeof containerTabs)[number]

export const containerDetailSearchSchema = z.object({
  tab: z.enum(containerTabs).default('overview').catch('overview'),
})

/** UI-only: there is no deploy endpoint yet, so these are demo validations. */
export const deployContainerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Container name is required')
    .regex(
      /^[a-z0-9-]+$/,
      'Only lowercase letters, numbers, and hyphens are allowed',
    ),
  imageType: z.enum(['public', 'private']),
  image: z.string().trim().min(1, 'Image name is required'),
  cpu: z.number().int().min(1).max(4),
  memory: z.number().int().min(1).max(8),
  port: z
    .string()
    .regex(/^\d+$/, 'Enter a port number')
    .refine((value) => {
      const port = Number(value)
      return port >= 1 && port <= 65535
    }, 'Port must be between 1 and 65535'),
  volumes: z.array(
    z.object({
      name: z.string().trim().min(1, 'Volume name is required'),
      mountPath: z.string().startsWith('/', 'Mount path must start with /'),
      sizeGb: z.number().int().min(1, 'At least 1 GB').max(100, 'Max 100 GB'),
    }),
  ),
})

export type DeployContainerValues = z.infer<typeof deployContainerSchema>
export type ImageType = DeployContainerValues['imageType']

export const imageTypeLabels: Record<ImageType, string> = {
  public: 'Public Registry',
  private: 'Private Registry',
}

const pricePerCore = 20000
const pricePerGb = 20000
const pricePerVolumeGb = 10000

/** Monthly estimate: compute + storage (first 1 GB of volumes is free). */
export function estimateMonthlyCost(
  values: Pick<DeployContainerValues, 'cpu' | 'memory' | 'volumes'>,
): number {
  const storageGb = values.volumes.reduce(
    (total, volume) =>
      total + (Number.isFinite(volume.sizeGb) ? volume.sizeGb : 0),
    0,
  )
  return (
    values.cpu * pricePerCore +
    values.memory * pricePerGb +
    Math.max(storageGb - 1, 0) * pricePerVolumeGb
  )
}
