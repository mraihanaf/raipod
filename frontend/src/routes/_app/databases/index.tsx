import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { DatabaseList } from '#/features/databases/database-list'
import {
  databaseListSearchDefaults,
  databaseListSearchSchema,
} from '#/features/databases/schemas'

export const Route = createFileRoute('/_app/databases/')({
  validateSearch: databaseListSearchSchema,
  search: { middlewares: [stripSearchParams(databaseListSearchDefaults)] },
  staticData: { crumbs: [{ label: 'Platform' }, { label: 'Database' }] },
  component: DatabasesPage,
})

function DatabasesPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <DatabaseList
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
