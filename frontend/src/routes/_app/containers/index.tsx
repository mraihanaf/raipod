import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { ContainerList } from '#/features/containers/container-list'
import { containerListSearchSchema } from '#/features/containers/schemas'

export const Route = createFileRoute('/_app/containers/')({
  validateSearch: containerListSearchSchema,
  search: {
    middlewares: [stripSearchParams(containerListSearchSchema.parse({}))],
  },
  staticData: { crumbs: [{ label: 'Platform' }, { label: 'Containers' }] },
  component: ContainersPage,
})

function ContainersPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <ContainerList
      search={search}
      onSearchChange={(patch) =>
        void navigate({
          search: (prev) => ({ ...prev, ...patch }),
          replace: true,
        })
      }
    />
  )
}
