import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { DomainList } from '#/features/domains/domain-list'
import { domainListSearchSchema } from '#/features/domains/schemas'

export const Route = createFileRoute('/_app/domains/')({
  validateSearch: domainListSearchSchema,
  search: {
    middlewares: [stripSearchParams(domainListSearchSchema.parse({}))],
  },
  staticData: { crumbs: [{ label: 'Platform' }, { label: 'Domain' }] },
  component: DomainsRoute,
})

function DomainsRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <DomainList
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
