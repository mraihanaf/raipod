import { createFileRoute } from '@tanstack/react-router'
import { SignUpForm } from '#/features/auth/sign-up-form'

export const Route = createFileRoute('/_auth/sign-up')({
  component: SignUpForm,
})
