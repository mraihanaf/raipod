import { createFileRoute } from '@tanstack/react-router'
import { zListUsersQuery } from '#/api/gen/zod.gen'
import { listUsersOptions } from '#/api/gen/@tanstack/react-query.gen'
import { UserList } from '#/features/users/user-list'

export const Route = createFileRoute('/users/')({
  // Pagination state lives in the URL, validated by the generated query schema.
  validateSearch: zListUsersQuery.pick({ after: true }),
  loaderDeps: ({ search }) => ({ after: search.after }),
  loader: ({ context, deps }) =>
    // Failures are shown by <UserList> (its query refetches); never block navigation on them.
    context.queryClient
      .ensureQueryData(listUsersOptions({ query: { after: deps.after } }))
      .catch(() => undefined),
  component: UsersPage,
})

function UsersPage() {
  const { after } = Route.useSearch()
  return <UserList after={after} />
}
