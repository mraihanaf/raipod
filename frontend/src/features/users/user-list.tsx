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
          className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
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
          <Link to="/users/new" className="text-indigo-600 underline">
            Create the first one
          </Link>
        </EmptyState>
      ) : null}
      {query.isSuccess && query.data.items.length > 0 ? (
        <>
          <table className="w-full overflow-hidden rounded-lg bg-white text-left text-sm shadow-sm ring-1 ring-slate-200">
            <thead className="bg-slate-100 text-xs text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Email</th>
                <th className="px-4 py-2">Role</th>
              </tr>
            </thead>
            <tbody>
              {query.data.items.map((user) => (
                <tr key={user.id} className="border-t border-slate-100">
                  <td className="px-4 py-2">
                    <Link
                      to="/users/$userId"
                      params={{ userId: user.id }}
                      className="text-indigo-600 hover:underline"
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
                className="text-indigo-600 hover:underline"
              >
                First page
              </Link>
            ) : null}
            {query.data.nextCursor === undefined ? null : (
              <Link
                to="/users"
                search={{ after: query.data.nextCursor }}
                className="text-indigo-600 hover:underline"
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
