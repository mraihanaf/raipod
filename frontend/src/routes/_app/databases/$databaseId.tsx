import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { DatabaseDetail } from '#/features/databases/database-detail'
import {
  databaseDetailSearchDefaults,
  databaseDetailSearchSchema,
} from '#/features/databases/schemas'

export const Route = createFileRoute('/_app/databases/$databaseId')({
  validateSearch: databaseDetailSearchSchema,
  search: { middlewares: [stripSearchParams(databaseDetailSearchDefaults)] },
  staticData: {
    crumbs: [{ label: 'Database', to: '/databases' }, { label: 'Details' }],
  },
  component: DatabaseDetailPage,
})

function DatabaseDetailPage() {
  const { databaseId } = Route.useParams()
  const { tab } = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <DatabaseDetail
      databaseId={databaseId}
      tab={tab}
      onTabChange={(next) =>
        void navigate({ search: { tab: next }, replace: true })
      }
    />
  )
}
