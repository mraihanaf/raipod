import { createFileRoute } from '@tanstack/react-router'
import { AccountSettings } from '#/features/settings/account-settings'

export const Route = createFileRoute('/_app/settings/account')({
  staticData: { crumbs: [{ label: 'Settings' }, { label: 'Account' }] },
  component: AccountSettings,
})
