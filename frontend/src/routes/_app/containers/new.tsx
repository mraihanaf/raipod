import { createFileRoute } from '@tanstack/react-router'
import { ContainerCreate } from '#/features/containers/container-create'

export const Route = createFileRoute('/_app/containers/new')({
  staticData: {
    crumbs: [
      { label: 'Containers', to: '/containers' },
      { label: 'Deploy Container' },
    ],
  },
  component: ContainerCreate,
})
