import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { VpsDetail } from '#/features/vps/vps-detail'
import { vpsDetailSearchSchema } from '#/features/vps/schemas'

export const Route = createFileRoute('/_app/vps/$vpsId')({
  validateSearch: vpsDetailSearchSchema,
  search: { middlewares: [stripSearchParams(vpsDetailSearchSchema.parse({}))] },
  staticData: { crumbs: [{ label: 'VPS', to: '/vps' }, { label: 'Details' }] },
  component: VpsDetailRoute,
})

function VpsDetailRoute() {
  const { vpsId } = Route.useParams()
  const { tab } = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <VpsDetail
      vpsId={vpsId}
      tab={tab}
      onTabChange={(next) =>
        void navigate({ search: { tab: next }, replace: true })
      }
    />
  )
}
