import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { UserForm } from '#/features/users/user-form'

export const Route = createFileRoute('/_app/users/new')({
  component: NewUserPage,
})

function NewUserPage() {
  const navigate = useNavigate()
  return (
    <section>
      <h1 className="mb-6 text-2xl font-semibold">New user</h1>
      <UserForm onCreated={() => void navigate({ to: '/users' })} />
    </section>
  )
}
