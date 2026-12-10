import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toFormErrors } from '#/api/errors'
import {
  createUserMutation,
  listUsersQueryKey,
} from '#/api/gen/@tanstack/react-query.gen'
import { zCreateUserBody } from '#/api/gen/zod.gen'
import type { CreateUserBody, User } from '#/api/gen'
import { ErrorState } from '#/components/states'
import { Button, Field, Input, Select, useToast } from '#/components/ui'
import { firstErrorMessage } from '#/lib/forms'

const roleOptions = [
  { value: 'member', label: 'Member' },
  { value: 'admin', label: 'Admin' },
] as const

const defaultValues: CreateUserBody = { email: '', name: '', role: 'member' }

export function UserForm({ onCreated }: { onCreated: (user: User) => void }) {
  const queryClient = useQueryClient()
  const toast = useToast()
  const create = useMutation({
    ...createUserMutation(),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: listUsersQueryKey() }),
  })

  const form = useForm({
    defaultValues,
    // The generated Zod schema is the single source of client-side validation rules.
    validators: { onChange: zCreateUserBody, onSubmit: zCreateUserBody },
    onSubmit: async ({ value, formApi }) => {
      try {
        const user = await create.mutateAsync({ body: value })
        toast.add({ title: 'User created' })
        onCreated(user)
      } catch (error) {
        // 422 -> field errors, 409 and others -> form-level message.
        const { form: formError, fields } = toFormErrors(error)
        formApi.setErrorMap({ onSubmit: { form: formError, fields } })
      }
    },
  })

  return (
    <form
      noValidate
      className="flex max-w-md flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        void form.handleSubmit()
      }}
    >
      <form.Field name="email">
        {(field) => (
          <Field
            label="Email"
            name={field.name}
            error={firstErrorMessage(field.state.meta.errors)}
          >
            <Input
              type="email"
              autoComplete="off"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
            />
          </Field>
        )}
      </form.Field>

      <form.Field name="name">
        {(field) => (
          <Field
            label="Name"
            name={field.name}
            error={firstErrorMessage(field.state.meta.errors)}
          >
            <Input
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
            />
          </Field>
        )}
      </form.Field>

      <form.Field name="role">
        {(field) => (
          <Field
            label="Role"
            name={field.name}
            error={firstErrorMessage(field.state.meta.errors)}
          >
            <Select
              value={field.state.value}
              onValueChange={field.handleChange}
              options={roleOptions}
            />
          </Field>
        )}
      </form.Field>

      <form.Subscribe
        selector={(state) => ({
          formError: firstErrorMessage(state.errors),
          submitting: state.isSubmitting,
        })}
      >
        {({ formError, submitting }) => (
          <>
            {formError ? <ErrorState message={formError} /> : null}
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Creating…' : 'Create user'}
            </Button>
          </>
        )}
      </form.Subscribe>
    </form>
  )
}
