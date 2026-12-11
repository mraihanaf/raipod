import { createFileRoute } from '@tanstack/react-router'
import { zListUsersQuery } from '#/api/gen/zod.gen'
import { listUsersOptions } from '#/api/gen/@tanstack/react-query.gen'
import { UserList } from '#/features/users/user-list'

export const Route = createFileRoute('/users/')({
  validateSearch: zListUsersQuery.pick({ after: true }),
  loaderDeps: ({ search }) => ({ after: search.after }),
  loader: ({ context, deps }) =>
    context.queryClient
      .ensureQueryData(listUsersOptions({ query: { after: deps.after } }))
      .catch(() => undefined),
  component: UsersPage,
})

function UsersPage() {
  const { after } = Route.useSearch()
  return <UserList after={after} />
}
