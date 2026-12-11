import { PlusIcon } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { PageHeader } from '#/components/page-header'
import { EmptyState } from '#/components/states'
import { buttonClasses } from '#/components/ui'

function DeployLink() {
  return (
    <Link to="/containers/new" className={buttonClasses()}>
      <PlusIcon size={16} aria-hidden />
      Deploy Container
    </Link>
  )
}

export function ContainerImages() {
  return (
    <>
      <PageHeader
        title="Images"
        description="Container images pulled for your deployments"
        actions={<DeployLink />}
      />
      <EmptyState title="No images yet">
        Images appear here once you deploy a container from a public or private
        registry.
      </EmptyState>
    </>
  )
}

export function ContainerVolumes() {
  return (
    <>
      <PageHeader
        title="Volumes"
        description="Persistent storage attached to your containers"
        actions={<DeployLink />}
      />
      <EmptyState title="No volumes yet">
        Add a volume mount when deploying a container. The first 1GB is free.
      </EmptyState>
    </>
  )
}
