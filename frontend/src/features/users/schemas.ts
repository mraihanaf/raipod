// UI-only extensions of the GENERATED schemas. Server-derived rules (email format, length
// limits, enum values) come from `#/api/gen/zod.gen` and must not be duplicated here.
//
// Users need no extensions. Example of what belongs in this file:
//
//   import { zCreateUserBody } from '#/api/gen/zod.gen'
//
//   export const createUserFormSchema = zCreateUserBody
//     .extend({ confirmEmail: z.string() })
//     .refine((v) => v.email === v.confirmEmail, {
//       path: ['confirmEmail'],
//       message: 'Emails do not match',
//     })
export {}
