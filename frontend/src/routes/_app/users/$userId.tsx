import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { z } from 'zod'
import { getUserOptions } from '#/api/gen/@tanstack/react-query.gen'
import { UserDetail } from '#/features/users/user-detail'

export const Route = createFileRoute('/_app/users/$userId')({
  params: {
    parse: (raw) => ({
      userId: z.coerce.number().int().min(1).parse(raw.userId),
    }),
    stringify: ({ userId }) => ({ userId: String(userId) }),
  },
  loader: ({ context, params }) =>
    context.queryClient.prefetchQuery(
      getUserOptions({ path: { id: params.userId } }),
    ),
  component: UserDetailPage,
})

function UserDetailPage() {
  const { userId } = Route.useParams()
  const navigate = useNavigate()
  return (
    <UserDetail
      userId={userId}
      onDeleted={() => void navigate({ to: '/users' })}
    />
  )
}
