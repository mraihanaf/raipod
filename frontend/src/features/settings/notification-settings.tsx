import { Panel } from '#/components/panel'
import { useForm } from '@tanstack/react-form'
import { useId } from 'react'
import {
  Checkbox,
  RadioGroup,
  RadioItem,
  Switch,
  useToast,
} from '#/components/ui'
import { SaveButton, SettingsForm } from './settings-card'
import { notificationsSchema } from './schemas'
import type { NotificationsValues, NotifyOption } from './schemas'

const defaultValues: NotificationsValues = {
  notify: 'all',
  communicationEmails: false,
  marketingEmails: false,
  socialEmails: true,
  securityEmails: true,
  mobileSettings: false,
}

type EmailKey = Extract<
  keyof NotificationsValues,
  'communicationEmails' | 'marketingEmails' | 'socialEmails' | 'securityEmails'
>

const emailRows: ReadonlyArray<{
  name: EmailKey
  title: string
  description: string
}> = [
  {
    name: 'communicationEmails',
    title: 'Communication emails',
    description: 'Receive emails about your account activity.',
  },
  {
    name: 'marketingEmails',
    title: 'Marketing emails',
    description: 'Receive emails about new products, features, and more.',
  },
  {
    name: 'socialEmails',
    title: 'Social emails',
    description: 'Receive emails for friend requests, follows, and more.',
  },
  {
    name: 'securityEmails',
    title: 'Security emails',
    description: 'Receive emails about your account activity and security.',
  },
]

function SwitchRow({
  title,
  description,
  checked,
  onCheckedChange,
}: {
  title: string
  description: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  const id = useId()
  return (
    <div className="flex items-center justify-between gap-6 rounded-xl border border-rd-border p-4">
      <div className="flex min-w-0 flex-col gap-0.5">
        <p id={id} className="text-sm font-medium">
          {title}
        </p>
        <p className="text-xs text-rd-muted">{description}</p>
      </div>
      <Switch
        aria-labelledby={id}
        checked={checked}
        onCheckedChange={(next) => onCheckedChange(next)}
      />
    </div>
  )
}

export function NotificationSettings() {
  const toast = useToast()
  const form = useForm({
    defaultValues,
    validators: { onSubmit: notificationsSchema },
    onSubmit: () => {
      toast.add({ title: 'Notifications updated' })
    },
  })

  return (
    <SettingsForm
      className="flex flex-col gap-6"
      onSubmit={() => void form.handleSubmit()}
    >
      <Panel
        title="Notifications"
        description="Configure how you receive notifications."
      >
        <p className="text-sm font-medium">Notify me about...</p>
        <form.Field name="notify">
          {(field) => (
            <RadioGroup<NotifyOption>
              aria-label="Notify me about..."
              name={field.name}
              value={field.state.value}
              onValueChange={(value) => field.handleChange(value)}
            >
              <RadioItem value="all">All new messages</RadioItem>
              <RadioItem value="mentions">
                Direct messages and mentions
              </RadioItem>
              <RadioItem value="none">Nothing</RadioItem>
            </RadioGroup>
          )}
        </form.Field>
      </Panel>
      <Panel title="Email Notifications">
        {emailRows.map((row) => (
          <form.Field key={row.name} name={row.name}>
            {(field) => (
              <SwitchRow
                title={row.title}
                description={row.description}
                checked={field.state.value}
                onCheckedChange={(checked) => field.handleChange(checked)}
              />
            )}
          </form.Field>
        ))}
        <div className="flex flex-col gap-1">
          <form.Field name="mobileSettings">
            {(field) => (
              <label className="flex w-fit cursor-pointer items-center gap-2.5 text-sm">
                <Checkbox
                  checked={field.state.value}
                  onCheckedChange={(checked) => field.handleChange(checked)}
                />
                Use different settings for my mobile devices
              </label>
            )}
          </form.Field>
          <p className="text-xs text-rd-muted">
            You can manage your mobile notifications in the mobile settings
            page.
          </p>
        </div>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(submitting) => (
            <SaveButton disabled={submitting}>Update notifications</SaveButton>
          )}
        </form.Subscribe>
      </Panel>
    </SettingsForm>
  )
}
