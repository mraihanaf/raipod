import { useForm } from '@tanstack/react-form'
import { Link, useNavigate } from '@tanstack/react-router'
import { Button, Field, Input } from '#/components/ui'
import { firstErrorMessage } from '#/lib/forms'
import { AuthHeading, LegalLinks, OrDivider } from './auth-layout'
import { GoogleButton } from './google-button'
import { signUpSchema } from './schemas'
import type { SignUpValues } from './schemas'

const defaultValues: SignUpValues = {
  firstName: '',
  lastName: '',
  company: '',
  email: '',
}

const fields = [
  {
    name: 'firstName',
    label: 'First Name',
    placeholder: 'John',
    autoComplete: 'given-name',
  },
  {
    name: 'lastName',
    label: 'Last Name',
    placeholder: 'Doe',
    autoComplete: 'family-name',
  },
  {
    name: 'company',
    label: 'Company Name',
    placeholder: 'Acme Inc',
    autoComplete: 'organization',
  },
  {
    name: 'email',
    label: 'Email address',
    placeholder: 'you@company.com',
    autoComplete: 'email',
  },
] as const

export function SignUpForm() {
  const navigate = useNavigate()
  const form = useForm({
    defaultValues,
    validators: { onSubmit: signUpSchema },
    onSubmit: () => navigate({ to: '/dashboard' }),
  })

  const renderField = (spec: (typeof fields)[number]) => (
    <form.Field key={spec.name} name={spec.name}>
      {(field) => (
        <Field
          label={spec.label}
          name={field.name}
          error={firstErrorMessage(field.state.meta.errors)}
        >
          <Input
            className="h-10 bg-rd-sidebar"
            type={spec.name === 'email' ? 'email' : 'text'}
            autoComplete={spec.autoComplete}
            placeholder={spec.placeholder}
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(event) => field.handleChange(event.target.value)}
          />
        </Field>
      )}
    </form.Field>
  )

  const [first, last, company, email] = fields

  return (
    <div className="flex flex-col gap-5">
      <AuthHeading
        title="Create your account"
        subtitle="Start managing your containers today"
      />
      <GoogleButton label="Sign up with Google" />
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
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-3">
          {renderField(first)}
          {renderField(last)}
        </div>
        {renderField(company)}
        {renderField(email)}
        <Button type="submit" size="lg" className="w-full">
          Create Account
        </Button>
      </form>
      <p className="flex justify-center gap-1 text-sm text-rd-muted">
        Already have an account?
        <Link
          to="/sign-in"
          className="font-medium text-rd-text hover:underline"
        >
          Sign in
        </Link>
      </p>
      <LegalLinks />
    </div>
  )
}
