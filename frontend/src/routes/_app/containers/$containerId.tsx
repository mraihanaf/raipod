import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { ContainerDetail } from '#/features/containers/container-detail'
import { containerDetailSearchSchema } from '#/features/containers/schemas'

export const Route = createFileRoute('/_app/containers/$containerId')({
  validateSearch: containerDetailSearchSchema,
  search: {
    middlewares: [stripSearchParams(containerDetailSearchSchema.parse({}))],
  },
  staticData: {
    crumbs: [{ label: 'Containers', to: '/containers' }, { label: 'Details' }],
  },
  component: ContainerDetailPage,
})

function ContainerDetailPage() {
  const { containerId } = Route.useParams()
  const { tab } = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <ContainerDetail
      key={containerId}
      containerId={containerId}
      tab={tab}
      onTabChange={(next) =>
        void navigate({ search: { tab: next }, replace: true })
      }
    />
  )
}
