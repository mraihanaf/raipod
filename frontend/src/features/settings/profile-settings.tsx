import { Panel } from '#/components/panel'
import { useForm } from '@tanstack/react-form'
import { Field, Input, Switch, useToast } from '#/components/ui'
import { firstErrorMessage } from '#/lib/forms'
import { SaveButton, SettingsForm } from './settings-card'
import { marketingSchema, profileSchema } from './schemas'
import type { MarketingValues, ProfileValues } from './schemas'

const profileDefaults: ProfileValues = {
  firstName: 'Demo',
  lastName: 'User',
  email: 'demo@raipod.com',
  company: 'KodingWorks',
  website: 'https://kodingworks.io',
}

const marketingDefaults: MarketingValues = { marketingEmails: true }

function ProfileInformationCard() {
  const toast = useToast()
  const form = useForm({
    defaultValues: profileDefaults,
    validators: { onSubmit: profileSchema },
    onSubmit: () => {
      toast.add({ title: 'Profile saved' })
    },
  })

  return (
    <Panel title="Profile Information">
      <SettingsForm onSubmit={() => void form.handleSubmit()}>
        <div className="grid gap-4 sm:grid-cols-2">
          <form.Field name="firstName">
            {(field) => (
              <Field
                label="First Name"
                name={field.name}
                error={firstErrorMessage(field.state.meta.errors)}
              >
                <Input
                  autoComplete="given-name"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              </Field>
            )}
          </form.Field>
          <form.Field name="lastName">
            {(field) => (
              <Field label="Last Name" name={field.name}>
                <Input
                  autoComplete="family-name"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              </Field>
            )}
          </form.Field>
        </div>
        <form.Field name="email">
          {(field) => (
            <Field
              label="Email"
              name={field.name}
              description="Email cannot be changed"
            >
              <Input type="email" value={field.state.value} disabled />
            </Field>
          )}
        </form.Field>
        <form.Field name="company">
          {(field) => (
            <Field label="Company" name={field.name}>
              <Input
                autoComplete="organization"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            </Field>
          )}
        </form.Field>
        <form.Field name="website">
          {(field) => (
            <Field
              label="Website"
              name={field.name}
              error={firstErrorMessage(field.state.meta.errors)}
            >
              <Input
                type="url"
                autoComplete="url"
                placeholder="https://"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            </Field>
          )}
        </form.Field>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(submitting) => (
            <SaveButton disabled={submitting}>Save Profile</SaveButton>
          )}
        </form.Subscribe>
      </SettingsForm>
    </Panel>
  )
}

function MarketingPreferencesCard() {
  const toast = useToast()
  const form = useForm({
    defaultValues: marketingDefaults,
    validators: { onSubmit: marketingSchema },
    onSubmit: () => {
      toast.add({ title: 'Preferences saved' })
    },
  })

  return (
    <Panel title="Email Marketing Preferences">
      <SettingsForm onSubmit={() => void form.handleSubmit()}>
        <form.Field name="marketingEmails">
          {(field) => (
            <div className="flex items-center justify-between gap-6">
              <div className="flex min-w-0 flex-col gap-0.5">
                <p id="marketing-emails-label" className="text-sm font-medium">
                  Marketing Emails
                </p>
                <p className="text-sm text-rd-muted">
                  Receive promotional emails, product updates, and special
                  offers from Raipod.
                </p>
              </div>
              <Switch
                aria-labelledby="marketing-emails-label"
                checked={field.state.value}
                onCheckedChange={(checked) => field.handleChange(checked)}
              />
            </div>
          )}
        </form.Field>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(submitting) => (
            <SaveButton disabled={submitting}>Save Preferences</SaveButton>
          )}
        </form.Subscribe>
      </SettingsForm>
    </Panel>
  )
}

export function ProfileSettings() {
  return (
    <>
      <ProfileInformationCard />
      <MarketingPreferencesCard />
    </>
  )
}
