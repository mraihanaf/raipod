import { Outlet, createFileRoute } from '@tanstack/react-router'
import { AuthLayout } from '#/features/auth/auth-layout'

export const Route = createFileRoute('/_auth')({
  component: AuthPage,
})

function AuthPage() {
  return (
    <AuthLayout>
      <Outlet />
    </AuthLayout>
  )
}
