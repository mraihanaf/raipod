import { createFileRoute } from '@tanstack/react-router'
import { ProfileSettings } from '#/features/settings/profile-settings'

export const Route = createFileRoute('/_app/settings/profile')({
  staticData: { crumbs: [{ label: 'Settings' }, { label: 'Profile' }] },
  component: ProfileSettings,
})
