import { z } from 'zod'

/** UI-only: there is no auth endpoint yet, so these are demo validations. */
export const signInSchema = z.object({
  email: z.email('Enter a valid email address'),
})

export const signUpSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required'),
  lastName: z.string(),
  company: z.string(),
  email: z.email('Enter a valid email address'),
})

export type SignInValues = z.infer<typeof signInSchema>
export type SignUpValues = z.infer<typeof signUpSchema>

/** Prefilled so the demo can click straight through. */
export const demoEmail = 'demo@raipod.com'
