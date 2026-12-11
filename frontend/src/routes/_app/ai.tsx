import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { AiPage } from '#/features/ai/ai-page'
import { aiSearchSchema } from '#/features/ai/schemas'

export const Route = createFileRoute('/_app/ai')({
  validateSearch: aiSearchSchema,
  search: { middlewares: [stripSearchParams(aiSearchSchema.parse({}))] },
  staticData: { crumbs: [{ label: 'Platform' }, { label: 'AI' }] },
  component: AiRoute,
})

function AiRoute() {
  const { tab } = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <AiPage
      tab={tab}
      onTabChange={(next) => void navigate({ search: { tab: next } })}
    />
  )
}
