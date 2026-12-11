import { createFileRoute } from '@tanstack/react-router'
import { DomainCreate } from '#/features/domains/domain-create'

export const Route = createFileRoute('/_app/domains/new')({
  staticData: {
    crumbs: [{ label: 'Domain', to: '/domains' }, { label: 'Register Domain' }],
  },
  component: DomainCreate,
})
