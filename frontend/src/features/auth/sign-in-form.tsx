import { useForm } from '@tanstack/react-form'
import { Link, useNavigate } from '@tanstack/react-router'
import { Button, Field, Input } from '#/components/ui'
import { firstErrorMessage } from '#/lib/forms'
import { AuthHeading, LegalLinks, OrDivider } from './auth-layout'
import { GoogleButton } from './google-button'
import { demoEmail, signInSchema } from './schemas'
import type { SignInValues } from './schemas'

const defaultValues: SignInValues = { email: demoEmail }

export function SignInForm() {
  const navigate = useNavigate()
  const form = useForm({
    defaultValues,
    validators: { onSubmit: signInSchema },
    onSubmit: () => navigate({ to: '/dashboard' }),
  })

  return (
    <div className="flex flex-col gap-5">
      <AuthHeading
        title="Welcome back"
        subtitle="Sign in to your account to continue"
      />
      <GoogleButton label="Continue with Google" />
      <OrDivider />
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault()
          event.stopPropagation()
          void form.handleSubmit()
        }}
      >
        <form.Field name="email">
          {(field) => (
            <Field
              label="Email address"
              name={field.name}
              error={firstErrorMessage(field.state.meta.errors)}
            >
              <Input
                className="h-10 bg-rd-sidebar"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            </Field>
          )}
        </form.Field>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(submitting) => (
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={submitting}
            >
              Send Verification Code
            </Button>
          )}
        </form.Subscribe>
      </form>
      <p className="flex justify-center gap-1 text-sm text-rd-muted">
        Don&apos;t have an account?
        <Link
          to="/sign-up"
          className="font-medium text-rd-text hover:underline"
        >
          Sign up
        </Link>
      </p>
      <LegalLinks />
    </div>
  )
}
