import { createFileRoute } from '@tanstack/react-router'
import { ContainerVolumes } from '#/features/containers/container-resources'

export const Route = createFileRoute('/_app/containers/volumes')({
  staticData: {
    crumbs: [{ label: 'Containers', to: '/containers' }, { label: 'Volumes' }],
  },
  component: ContainerVolumes,
})
