import { createFileRoute } from '@tanstack/react-router'
import { DisplaySettings } from '#/features/settings/display-settings'

export const Route = createFileRoute('/_app/settings/display')({
  staticData: { crumbs: [{ label: 'Settings' }, { label: 'Display' }] },
  component: DisplaySettings,
})
