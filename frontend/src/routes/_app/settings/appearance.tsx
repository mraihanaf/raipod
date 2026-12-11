import { createFileRoute } from '@tanstack/react-router'
import { AppearanceSettings } from '#/features/settings/appearance-settings'

export const Route = createFileRoute('/_app/settings/appearance')({
  staticData: { crumbs: [{ label: 'Settings' }, { label: 'Appearance' }] },
  component: AppearanceSettings,
})
