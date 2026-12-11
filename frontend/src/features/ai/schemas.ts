import { z } from 'zod'
import { aiTabs } from './data'

/** URL state for the AI page: the selected tab. */
export const aiSearchSchema = z.object({
  tab: z.enum(aiTabs).default('quick-start'),
})
