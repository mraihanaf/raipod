import { CloudIcon, LightningIcon, MapPinIcon } from '@phosphor-icons/react'
import { useForm } from '@tanstack/react-form'
import { useNavigate } from '@tanstack/react-router'
import { DataTable, Th } from '#/components/data-table'
import { PageHeader } from '#/components/page-header'
import {
  Button,
  Field,
  Input,
  RadioCard,
  RadioGroup,
  RadioItem,
  Select,
  useToast,
} from '#/components/ui'
import { cn } from '#/lib/cn'
import { firstErrorMessage } from '#/lib/forms'
import { formatRupiah, operatingSystems, plans, regions } from './data'
import { BackButton } from '#/components/back-button'
import { Panel } from '#/components/panel'
import { createVpsSchema } from './schemas'
import type { CreateVpsValues } from './schemas'

const defaultValues: CreateVpsValues = {
  name: '',
  region: 'singapore',
  os: 'ubuntu-24.04',
  planId: '',
}

const cell = 'h-11 border-t border-rd-border px-4 align-middle text-[13px]'

export function VpsCreate() {
  const toast = useToast()
  const navigate = useNavigate()
  const form = useForm({
    defaultValues,
    validators: { onSubmit: createVpsSchema },
    onSubmit: async ({ value }) => {
      toast.add({
        title: `VPS "${value.name.trim()}" is being created`,
        description: 'It will appear in the list once it is ready.',
      })
      await navigate({ to: '/vps' })
    },
  })

  return (
    <>
      <PageHeader
        leading={<BackButton to="/vps" label="Back to VPS" />}
        title="Create VPS"
        description="Configure your virtual private server"
      />

      <form
        noValidate
        className="flex flex-col gap-6 lg:flex-row lg:items-start"
        onSubmit={(event) => {
          event.preventDefault()
          event.stopPropagation()
          void form.handleSubmit()
        }}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <Panel title="VPS Name">
            <form.Field name="name">
              {(field) => (
                <Field
                  label="Name"
                  name={field.name}
                  error={firstErrorMessage(field.state.meta.errors)}
                >
                  <Input
                    autoComplete="off"
                    placeholder="Enter VPS name (minimum 3 characters)"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                </Field>
              )}
            </form.Field>
          </Panel>

          <Panel
            title="Select Region"
            description="Choose the region closest to your users for better performance."
          >
            <form.Field name="region">
              {(field) => (
                <RadioGroup
                  aria-label="Region"
                  name={field.name}
                  value={field.state.value}
                  onValueChange={field.handleChange}
                  className="sm:flex-row"
                >
                  {regions.map((region) => (
                    <RadioCard key={region.value} value={region.value}>
                      <span className="flex flex-col gap-1 py-1">
                        <span className="flex items-center gap-2 font-medium">
                          <MapPinIcon size={16} aria-hidden />
                          {region.label}
                        </span>
                        <span className="text-xs text-rd-muted">
                          {region.country}
                        </span>
                      </span>
                    </RadioCard>
                  ))}
                </RadioGroup>
              )}
            </form.Field>
          </Panel>

          <Panel
            title="Select Operating System"
            description="Choose the operating system for your VPS."
          >
            <form.Field name="os">
              {(field) => (
                <Field label="Operating System" name={field.name}>
                  <Select
                    aria-label="Operating System"
                    value={field.state.value}
                    onValueChange={field.handleChange}
                    options={operatingSystems}
                  />
                </Field>
              )}
            </form.Field>
          </Panel>

          <Panel
            title="Select Server Plan"
            description="Choose the plan that best fits your needs."
          >
            <form.Field name="planId">
              {(field) => {
                const error = firstErrorMessage(field.state.meta.errors)
                return (
                  <div className="flex flex-col gap-2">
                    <RadioGroup
                      aria-label="Server plan"
                      name={field.name}
                      value={field.state.value}
                      onValueChange={field.handleChange}
                    >
                      <DataTable minWidth="min-w-[600px]">
                        <thead>
                          <tr>
                            <Th>Provider</Th>
                            <Th>CPU</Th>
                            <Th>Ram</Th>
                            <Th>Storage</Th>
                            <Th>Egress</Th>
                            <Th className="text-right">Price</Th>
                          </tr>
                        </thead>
                        <tbody>
                          {plans.map((plan) => {
                            const selected = field.state.value === plan.id
                            return (
                              <tr
                                key={plan.id}
                                onClick={() => field.handleChange(plan.id)}
                                className={cn(
                                  'cursor-pointer text-rd-text transition-colors hover:bg-rd-neutral-bg',
                                  selected && 'bg-rd-neutral-bg',
                                )}
                              >
                                <td className={cell}>
                                  <RadioItem
                                    value={plan.id}
                                    className="whitespace-nowrap"
                                  >
                                    <CloudIcon
                                      size={16}
                                      aria-hidden
                                      className="text-rd-muted"
                                    />
                                    {plan.provider}
                                    <span className="sr-only">
                                      {`, ${plan.cpu}, ${plan.ram} RAM, ${plan.storage} storage, ${formatRupiah(plan.price)} per month`}
                                    </span>
                                  </RadioItem>
                                </td>
                                <td className={cell}>{plan.cpu}</td>
                                <td className={cell}>{plan.ram}</td>
                                <td className={cell}>{plan.storage}</td>
                                <td className={cn(cell, 'text-rd-muted')}>
                                  {plan.egress}
                                </td>
                                <td
                                  className={cn(
                                    cell,
                                    'text-right font-medium whitespace-nowrap',
                                  )}
                                >
                                  {formatRupiah(plan.price)}
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </DataTable>
                    </RadioGroup>
                    {error ? (
                      <p role="alert" className="text-sm text-rd-err">
                        {error}
                      </p>
                    ) : null}
                  </div>
                )
              }}
            </form.Field>
          </Panel>
        </div>

        <aside className="flex w-full flex-col gap-4 lg:sticky lg:top-6 lg:w-[340px] lg:shrink-0">
          <Panel title="Configuration Summary">
            <form.Subscribe selector={(state) => state.values}>
              {(values) => {
                const plan = plans.find((p) => p.id === values.planId)
                const region = regions.find((r) => r.value === values.region)
                const os = operatingSystems.find((o) => o.value === values.os)
                return (
                  <>
                    <dl className="flex flex-col gap-4">
                      <SummaryItem
                        label="VPS Name"
                        value={values.name.trim() || 'Not specified'}
                      />
                      <SummaryItem
                        label="Region"
                        value={region?.label ?? values.region}
                      />
                      <SummaryItem
                        label="Operating System"
                        value={os?.label ?? values.os}
                      />
                    </dl>
                    {plan ? (
                      <div className="flex flex-col gap-1 rounded-lg bg-rd-neutral-bg px-3 py-2.5 text-sm">
                        <span className="font-medium text-rd-text">
                          {plan.provider} · {plan.cpu} · {plan.ram}
                        </span>
                        <span className="text-xs text-rd-muted">
                          {plan.storage} storage · {plan.egress}
                        </span>
                      </div>
                    ) : (
                      <div className="flex h-10 items-center justify-center rounded-lg bg-rd-neutral-bg text-sm text-rd-muted">
                        No plan selected
                      </div>
                    )}
                    <div className="flex flex-col gap-0.5">
                      <div className="flex justify-between gap-2 text-sm font-semibold text-rd-text">
                        <span>Total Cost</span>
                        <span data-testid="vps-total">
                          {formatRupiah(plan?.price ?? 0)}/month
                        </span>
                      </div>
                      <p className="text-xs text-rd-muted">
                        Billed monthly • Cancel anytime
                      </p>
                    </div>
                  </>
                )
              }}
            </form.Subscribe>
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(submitting) => (
                <Button type="submit" className="w-full" disabled={submitting}>
                  <LightningIcon size={16} aria-hidden />
                  Create VPS
                </Button>
              )}
            </form.Subscribe>
          </Panel>
        </aside>
      </form>
    </>
  )
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs font-medium text-rd-muted uppercase">{label}</dt>
      <dd className="text-sm font-medium break-words text-rd-text">{value}</dd>
    </div>
  )
}
