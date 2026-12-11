import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { BillingPage } from '#/features/billing/billing-page'
import { billingSearchSchema } from '#/features/billing/schemas'

export const Route = createFileRoute('/_app/billing')({
  validateSearch: billingSearchSchema,
  search: { middlewares: [stripSearchParams(billingSearchSchema.parse({}))] },
  staticData: { crumbs: [{ label: 'Platform' }, { label: 'Billing' }] },
  component: BillingRoute,
})

function BillingRoute() {
  const { tab } = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <BillingPage
      tab={tab}
      onTabChange={(next) => void navigate({ search: { tab: next } })}
    />
  )
}
