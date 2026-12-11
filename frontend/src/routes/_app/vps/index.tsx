import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { VpsList } from '#/features/vps/vps-list'
import { vpsListSearchSchema } from '#/features/vps/schemas'

export const Route = createFileRoute('/_app/vps/')({
  validateSearch: vpsListSearchSchema,
  search: { middlewares: [stripSearchParams(vpsListSearchSchema.parse({}))] },
  staticData: { crumbs: [{ label: 'Platform' }, { label: 'VPS' }] },
  component: VpsRoute,
})

function VpsRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <VpsList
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
