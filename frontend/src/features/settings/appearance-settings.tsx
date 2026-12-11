import { Panel } from '#/components/panel'
import { useForm } from '@tanstack/react-form'
import { Field, RadioCard, RadioGroup, Select, useToast } from '#/components/ui'
import { cn } from '#/lib/cn'
import { useTheme } from '#/lib/theme'
import type { Theme } from '#/lib/theme'
import { GroupHeading, SaveButton, SettingsForm } from './settings-card'
import { appearanceSchema } from './schemas'
import type { AppearanceValues, Font } from './schemas'

const fontOptions: ReadonlyArray<{ value: Font; label: string }> = [
  { value: 'inter', label: 'Inter' },
  { value: 'jetbrains-mono', label: 'JetBrains Mono' },
  { value: 'system', label: 'System' },
]

/** Fixed swatches: the preview shows the theme itself, not the current one. */
const previews: Record<Theme, { surface: string; line: string }> = {
  light: { surface: 'bg-[#f4f4f5]', line: 'bg-[#d4d4d8]' },
  dark: { surface: 'bg-[#0a0a0a]', line: 'bg-[#404040]' },
}

function ThemeOption({ value, label }: { value: Theme; label: string }) {
  const preview = previews[value]
  return (
    <RadioCard value={value} className="group flex-col">
      <span
        aria-hidden
        className={cn(
          'flex h-[120px] w-full flex-col gap-2 rounded-xl p-3',
          preview.surface,
        )}
      >
        <span className={cn('h-2.5 w-2/3 rounded-full', preview.line)} />
        <span className={cn('h-2.5 w-5/6 rounded-full', preview.line)} />
        <span className={cn('h-2.5 w-1/2 rounded-full', preview.line)} />
      </span>
      <span className="text-rd-muted group-data-[checked]:font-medium group-data-[checked]:text-rd-text">
        {label}
      </span>
    </RadioCard>
  )
}

/** The theme applies on "Update preferences", like every other setting here. */
export function AppearanceSettings() {
  const toast = useToast()
  const { theme, setTheme } = useTheme()
  const defaultValues: AppearanceValues = { font: 'inter', theme }
  const form = useForm({
    defaultValues,
    validators: { onSubmit: appearanceSchema },
    onSubmit: ({ value }) => {
      setTheme(value.theme)
      toast.add({ title: 'Preferences updated' })
    },
  })

  return (
    <Panel
      title="Appearance"
      description="Customize the appearance of the app. Automatically switch between day and night themes."
    >
      <SettingsForm onSubmit={() => void form.handleSubmit()}>
        <form.Field name="font">
          {(field) => (
            <Field
              label="Font"
              name={field.name}
              description="Set the font you want to use in the dashboard."
            >
              <Select
                value={field.state.value}
                onValueChange={(value) => field.handleChange(value)}
                options={fontOptions}
              />
            </Field>
          )}
        </form.Field>
        <GroupHeading
          label="Theme"
          hint="Select the theme for the dashboard."
        />
        <form.Field name="theme">
          {(field) => (
            <RadioGroup<Theme>
              aria-label="Theme"
              name={field.name}
              value={field.state.value}
              onValueChange={(value) => field.handleChange(value)}
              className="grid grid-cols-2 gap-4 sm:max-w-md"
            >
              <ThemeOption value="light" label="Light" />
              <ThemeOption value="dark" label="Dark" />
            </RadioGroup>
          )}
        </form.Field>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(submitting) => (
            <SaveButton disabled={submitting}>Update preferences</SaveButton>
          )}
        </form.Subscribe>
      </SettingsForm>
    </Panel>
  )
}
