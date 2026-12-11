import { createFileRoute } from '@tanstack/react-router'
import { VpsCreate } from '#/features/vps/vps-create'

export const Route = createFileRoute('/_app/vps/new')({
  staticData: {
    crumbs: [{ label: 'VPS', to: '/vps' }, { label: 'Create VPS' }],
  },
  component: VpsCreate,
})
