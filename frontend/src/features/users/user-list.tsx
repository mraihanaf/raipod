import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { errorMessage } from '#/api/errors'
import { listUsersOptions } from '#/api/gen/@tanstack/react-query.gen'
import { EmptyState, ErrorState, LoadingState } from '#/components/states'

export function UserList({ after }: { after: number }) {
  const query = useQuery(listUsersOptions({ query: { after } }))

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Users</h1>
        <Link
          to="/users/new"
          className="rounded-md bg-rd-text px-3 py-2 text-sm font-semibold text-rd-bg"
        >
          New user
        </Link>
      </div>

      {query.isPending ? <LoadingState label="Loading users…" /> : null}
      {query.isError ? (
        <ErrorState
          message={errorMessage(query.error)}
          onRetry={() => void query.refetch()}
        />
      ) : null}
      {query.isSuccess && query.data.items.length === 0 ? (
        <EmptyState title="No users yet">
          <Link to="/users/new" className="text-rd-accent underline">
            Create the first one
          </Link>
        </EmptyState>
      ) : null}
      {query.isSuccess && query.data.items.length > 0 ? (
        <>
          <table className="w-full overflow-hidden rounded-lg bg-rd-card text-left text-sm ring-1 ring-rd-border">
            <thead className="bg-rd-neutral-bg text-xs text-rd-muted uppercase">
              <tr>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Email</th>
                <th className="px-4 py-2">Role</th>
              </tr>
            </thead>
            <tbody>
              {query.data.items.map((user) => (
                <tr key={user.id} className="border-t border-rd-border">
                  <td className="px-4 py-2">
                    <Link
                      to="/users/$userId"
                      params={{ userId: user.id }}
                      className="text-rd-accent hover:underline"
                    >
                      {user.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2">{user.email}</td>
                  <td className="px-4 py-2">{user.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <nav aria-label="Pagination" className="mt-4 flex gap-4 text-sm">
            {after > 0 ? (
              <Link
                to="/users"
                search={{ after: 0 }}
                className="text-rd-accent hover:underline"
              >
                First page
              </Link>
            ) : null}
            {query.data.nextCursor === undefined ? null : (
              <Link
                to="/users"
                search={{ after: query.data.nextCursor }}
                className="text-rd-accent hover:underline"
              >
                Next page
              </Link>
            )}
          </nav>
        </>
      ) : null}
    </section>
  )
}
