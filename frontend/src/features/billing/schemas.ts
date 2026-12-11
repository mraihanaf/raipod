import { z } from 'zod'
import { billingTabs } from './data'

/** URL state for the billing page: the selected tab. */
export const billingSearchSchema = z.object({
  tab: z.enum(billingTabs).default('transactions'),
})
