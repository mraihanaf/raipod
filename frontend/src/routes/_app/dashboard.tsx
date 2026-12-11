import { createFileRoute } from '@tanstack/react-router'
import { Dashboard } from '#/features/dashboard/dashboard'

export const Route = createFileRoute('/_app/dashboard')({
  staticData: { crumbs: [{ label: 'Platform' }, { label: 'Dashboard' }] },
  component: Dashboard,
})
