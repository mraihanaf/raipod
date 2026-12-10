import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { errorMessage, problemStatus } from '#/api/errors'
import {
  deleteUserMutation,
  getUserOptions,
  listUsersQueryKey,
} from '#/api/gen/@tanstack/react-query.gen'
import { EmptyState, ErrorState, LoadingState } from '#/components/states'
import { Button, Dialog, useToast } from '#/components/ui'

export function UserDetail({
  userId,
  onDeleted,
}: {
  userId: number
  onDeleted: () => void
}) {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [confirming, setConfirming] = useState(false)
  const query = useQuery(getUserOptions({ path: { id: userId } }))
  const remove = useMutation({
    ...deleteUserMutation(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: listUsersQueryKey() })
      toast.add({ title: 'User deleted' })
      onDeleted()
    },
  })

  if (query.isPending) return <LoadingState label="Loading user…" />
  if (query.isError) {
    if (problemStatus(query.error) === 404) {
      return (
        <EmptyState title="User not found">
          <Link to="/users" className="text-indigo-600 underline">
            Back to users
          </Link>
        </EmptyState>
      )
    }
    return (
      <ErrorState
        message={errorMessage(query.error)}
        onRetry={() => void query.refetch()}
      />
    )
  }

  const user = query.data
  return (
    <section>
      <h1 className="text-2xl font-semibold">{user.name}</h1>
      <dl className="mt-4 grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
        <dt className="text-slate-500">Email</dt>
        <dd>{user.email}</dd>
        <dt className="text-slate-500">Role</dt>
        <dd>{user.role}</dd>
        <dt className="text-slate-500">Created</dt>
        <dd>{new Date(user.createdAt).toLocaleString()}</dd>
      </dl>
      <div className="mt-6 flex gap-3">
        <Link
          to="/users"
          className="rounded-md px-3 py-2 text-sm ring-1 ring-slate-300"
        >
          Back
        </Link>
        <Button variant="danger" onClick={() => setConfirming(true)}>
          Delete
        </Button>
      </div>

      <Dialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Delete user?"
        description={`This permanently deletes ${user.name}.`}
      >
        {remove.isError ? (
          <ErrorState message={errorMessage(remove.error)} />
        ) : null}
        <div className="mt-4 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setConfirming(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            disabled={remove.isPending}
            onClick={() => remove.mutate({ path: { id: userId } })}
          >
            {remove.isPending ? 'Deleting…' : 'Delete'}
          </Button>
        </div>
      </Dialog>
    </section>
  )
}
