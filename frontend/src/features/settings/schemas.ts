import { z } from 'zod'

/** UI-only: there is no settings endpoint yet, so these are demo validations. */
export const profileSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required'),
  lastName: z.string(),
  email: z.email('Enter a valid email address'),
  company: z.string(),
  website: z.union([z.literal(''), z.url('Enter a valid URL')]),
})

export const marketingSchema = z.object({
  marketingEmails: z.boolean(),
})

export const languages = ['en', 'id', 'es', 'fr', 'de', 'ja'] as const
export type Language = (typeof languages)[number]

export const accountSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  dateOfBirth: z.string(),
  language: z.enum(languages),
})

export const fonts = ['inter', 'jetbrains-mono', 'system'] as const
export type Font = (typeof fonts)[number]

export const appearanceSchema = z.object({
  font: z.enum(fonts),
  theme: z.enum(['light', 'dark']),
})

export const sidebarItems = [
  'recents',
  'home',
  'applications',
  'desktop',
  'downloads',
  'documents',
] as const
export type SidebarItem = (typeof sidebarItems)[number]

export const displaySchema = z.object({
  items: z
    .array(z.enum(sidebarItems))
    .min(1, 'You have to select at least one item.'),
})

export const notifyOptions = ['all', 'mentions', 'none'] as const
export type NotifyOption = (typeof notifyOptions)[number]

export const notificationsSchema = z.object({
  notify: z.enum(notifyOptions),
  communicationEmails: z.boolean(),
  marketingEmails: z.boolean(),
  socialEmails: z.boolean(),
  securityEmails: z.boolean(),
  mobileSettings: z.boolean(),
})

export type ProfileValues = z.infer<typeof profileSchema>
export type MarketingValues = z.infer<typeof marketingSchema>
export type AccountValues = z.infer<typeof accountSchema>
export type AppearanceValues = z.infer<typeof appearanceSchema>
export type DisplayValues = z.infer<typeof displaySchema>
export type NotificationsValues = z.infer<typeof notificationsSchema>
