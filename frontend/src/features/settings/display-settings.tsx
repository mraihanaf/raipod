import { Panel } from '#/components/panel'
import { useForm } from '@tanstack/react-form'
import { Checkbox, useToast } from '#/components/ui'
import { firstErrorMessage } from '#/lib/forms'
import { GroupHeading, SaveButton, SettingsForm } from './settings-card'
import { displaySchema } from './schemas'
import type { DisplayValues, SidebarItem } from './schemas'

const itemOptions: ReadonlyArray<{ value: SidebarItem; label: string }> = [
  { value: 'recents', label: 'Recents' },
  { value: 'home', label: 'Home' },
  { value: 'applications', label: 'Applications' },
  { value: 'desktop', label: 'Desktop' },
  { value: 'downloads', label: 'Downloads' },
  { value: 'documents', label: 'Documents' },
]

const defaultValues: DisplayValues = { items: ['recents', 'home'] }

export function DisplaySettings() {
  const toast = useToast()
  const form = useForm({
    defaultValues,
    validators: { onSubmit: displaySchema },
    onSubmit: () => {
      toast.add({ title: 'Display updated' })
    },
  })

  return (
    <Panel
      title="Display"
      description="Turn items on or off to control what's displayed in the app."
    >
      <SettingsForm onSubmit={() => void form.handleSubmit()}>
        <form.Field name="items">
          {(field) => {
            const error = firstErrorMessage(field.state.meta.errors)
            return (
              <fieldset className="flex flex-col gap-4">
                <legend className="contents">
                  <GroupHeading
                    label="Sidebar"
                    hint="Select the items you want to display in the sidebar."
                  />
                </legend>
                {itemOptions.map((option) => (
                  <label
                    key={option.value}
                    className="flex w-fit cursor-pointer items-center gap-2.5 text-sm"
                  >
                    <Checkbox
                      checked={field.state.value.includes(option.value)}
                      onCheckedChange={(checked) =>
                        field.handleChange(
                          checked
                            ? [...field.state.value, option.value]
                            : field.state.value.filter(
                                (item) => item !== option.value,
                              ),
                        )
                      }
                    />
                    {option.label}
                  </label>
                ))}
                {error ? (
                  <p role="alert" className="text-sm text-rd-err">
                    {error}
                  </p>
                ) : null}
              </fieldset>
            )
          }}
        </form.Field>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(submitting) => (
            <SaveButton disabled={submitting}>Update display</SaveButton>
          )}
        </form.Subscribe>
      </SettingsForm>
    </Panel>
  )
}
