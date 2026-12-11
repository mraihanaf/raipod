import { Panel } from '#/components/panel'
import { useForm } from '@tanstack/react-form'
import { Field, Input, Select, useToast } from '#/components/ui'
import { firstErrorMessage } from '#/lib/forms'
import { SaveButton, SettingsForm } from './settings-card'
import { accountSchema } from './schemas'
import type { AccountValues, Language } from './schemas'

const languageOptions: ReadonlyArray<{ value: Language; label: string }> = [
  { value: 'en', label: 'English' },
  { value: 'id', label: 'Bahasa Indonesia' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'de', label: 'Deutsch' },
  { value: 'ja', label: '日本語' },
]

const defaultValues: AccountValues = {
  name: 'Demo User',
  dateOfBirth: '',
  language: 'en',
}

export function AccountSettings() {
  const toast = useToast()
  const form = useForm({
    defaultValues,
    validators: { onSubmit: accountSchema },
    onSubmit: () => {
      toast.add({ title: 'Account updated' })
    },
  })

  return (
    <Panel
      title="Account"
      description="Update your account settings. Set your preferred language and timezone."
    >
      <SettingsForm onSubmit={() => void form.handleSubmit()}>
        <form.Field name="name">
          {(field) => (
            <Field
              label="Name"
              name={field.name}
              description="This is the name that will be displayed on your profile and in emails."
              error={firstErrorMessage(field.state.meta.errors)}
            >
              <Input
                autoComplete="name"
                placeholder="Your name"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            </Field>
          )}
        </form.Field>
        <form.Field name="dateOfBirth">
          {(field) => (
            <Field
              label="Date of birth"
              name={field.name}
              description="Your date of birth is used to calculate your age."
            >
              <Input
                type="date"
                autoComplete="bday"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            </Field>
          )}
        </form.Field>
        <form.Field name="language">
          {(field) => (
            <Field
              label="Language"
              name={field.name}
              description="This is the language that will be used in the dashboard."
            >
              <Select
                value={field.state.value}
                onValueChange={(value) => field.handleChange(value)}
                options={languageOptions}
              />
            </Field>
          )}
        </form.Field>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(submitting) => (
            <SaveButton disabled={submitting}>Update account</SaveButton>
          )}
        </form.Subscribe>
      </SettingsForm>
    </Panel>
  )
}
