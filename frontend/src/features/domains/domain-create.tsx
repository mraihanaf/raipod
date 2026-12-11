import { GlobeIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useForm } from '@tanstack/react-form'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { PageHeader } from '#/components/page-header'
import { Button, Input, useToast } from '#/components/ui'
import { firstErrorMessage } from '#/lib/forms'
import { formatRupiah, tldOffers } from './data'
import { BackButton } from '#/components/back-button'
import { Panel } from '#/components/panel'
import { domainSearchFormSchema } from './schemas'

export function DomainCreate() {
  const toast = useToast()
  const navigate = useNavigate()
  const [searched, setSearched] = useState<string | null>(null)
  const form = useForm({
    defaultValues: { query: '' },
    validators: { onSubmit: domainSearchFormSchema },
    onSubmit: ({ value }) => setSearched(value.query.trim().toLowerCase()),
  })

  const register = (domain: string) => {
    toast.add({ title: `${domain} registered` })
    void navigate({ to: '/domains' })
  }

  return (
    <>
      <PageHeader
        leading={<BackButton to="/domains" label="Back to domains" />}
        title="Register Domain"
        description="Search and register a new domain for your project"
      />

      <Panel
        title="Find Your Domain"
        description="Enter the domain name you want to register."
      >
        <form
          noValidate
          className="flex flex-col gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <form.Field name="query">
            {(field) => {
              const error = firstErrorMessage(field.state.meta.errors)
              return (
                <>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="relative min-w-0 flex-1">
                      <GlobeIcon
                        size={16}
                        aria-hidden
                        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-rd-muted"
                      />
                      <Input
                        aria-label="Domain name"
                        aria-invalid={error ? true : undefined}
                        placeholder="yourdomain"
                        autoComplete="off"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        className="pl-9"
                      />
                    </div>
                    <Button type="submit" size="lg">
                      <MagnifyingGlassIcon size={16} aria-hidden />
                      Search
                    </Button>
                  </div>
                  {error ? (
                    <p role="alert" className="text-sm text-rd-err">
                      {error}
                    </p>
                  ) : null}
                </>
              )
            }}
          </form.Field>
        </form>
      </Panel>

      {searched ? (
        <Panel
          title="Available Domains"
          description={`Results for "${searched}"`}
        >
          <ul className="flex flex-col divide-y divide-rd-border overflow-hidden rounded-xl border border-rd-border">
            {tldOffers.map(({ tld, price }) => {
              const domain = `${searched}${tld}`
              return (
                <li
                  key={tld}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                >
                  <span className="min-w-0 text-sm font-medium break-all text-rd-text">
                    {domain}
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="text-sm text-rd-muted">
                      {formatRupiah(price)}/year
                    </span>
                    <Button variant="outline" onClick={() => register(domain)}>
                      Register
                    </Button>
                  </span>
                </li>
              )
            })}
          </ul>
        </Panel>
      ) : null}
    </>
  )
}
