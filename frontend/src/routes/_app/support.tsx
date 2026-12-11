import { createFileRoute } from '@tanstack/react-router'
import { SupportPage } from '#/features/support/support-page'

export const Route = createFileRoute('/_app/support')({
  staticData: { crumbs: [{ label: 'Platform' }, { label: 'Support' }] },
  component: SupportPage,
})
