import { useNavigate } from '@tanstack/react-router'
import { PageHeader } from '#/components/page-header'
import { useToast } from '#/components/ui'
import { BackButton } from '#/components/back-button'
import { DeployContainerForm } from './deploy-container-form'

export function ContainerCreate() {
  const toast = useToast()
  const navigate = useNavigate()
  return (
    <>
      <PageHeader
        leading={<BackButton to="/containers" label="Back to containers" />}
        title="Deploy Container"
        description="Configure and deploy your containerized application"
      />
      <DeployContainerForm
        onDeployed={(values) => {
          toast.add({
            title: 'Container deployed',
            description: `${values.name} is being deployed from ${values.image}.`,
          })
          void navigate({ to: '/containers' })
        }}
      />
    </>
  )
}
