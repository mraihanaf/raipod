import { createFileRoute } from '@tanstack/react-router'
import { ContainerImages } from '#/features/containers/container-resources'

export const Route = createFileRoute('/_app/containers/images')({
  staticData: {
    crumbs: [{ label: 'Containers', to: '/containers' }, { label: 'Images' }],
  },
  component: ContainerImages,
})
