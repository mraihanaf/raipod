import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { DomainDetail } from '#/features/domains/domain-detail'
import { domainDetailSearchSchema } from '#/features/domains/schemas'

export const Route = createFileRoute('/_app/domains/$domainId')({
  validateSearch: domainDetailSearchSchema,
  search: {
    middlewares: [stripSearchParams(domainDetailSearchSchema.parse({}))],
  },
  staticData: {
    crumbs: [{ label: 'Domain', to: '/domains' }, { label: 'Details' }],
  },
  component: DomainDetailRoute,
})

function DomainDetailRoute() {
  const { domainId } = Route.useParams()
  const { tab } = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <DomainDetail
      domainId={domainId}
      tab={tab}
      onTabChange={(next) =>
        void navigate({ search: { tab: next }, replace: true })
      }
    />
  )
}
