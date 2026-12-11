import { CaretLeftIcon, DatabaseIcon, MapPinIcon } from '@phosphor-icons/react'
import { useForm } from '@tanstack/react-form'
import { Link, useNavigate } from '@tanstack/react-router'
import { PageHeader } from '#/components/page-header'
import {
  Button,
  Field,
  Input,
  RadioCard,
  RadioGroup,
  Slider,
  buttonClasses,
  useToast,
} from '#/components/ui'
import { firstErrorMessage } from '#/lib/forms'
import {
  createRegions,
  engines,
  formatRupiah,
  instanceTypes,
  storageMax,
  storageMin,
  storagePresets,
  storagePricePerGb,
} from './data'
import { LabeledValue } from './panel'
import { Panel } from '#/components/panel'
import { createDatabaseSchema } from './schemas'
import type { CreateDatabaseValues } from './schemas'

const defaultValues: CreateDatabaseValues = {
  name: '',
  engine: 'postgresql',
  region: 'jakarta',
  instanceType: 'shared',
  storageGb: 1,
}

const optionGrid = 'grid grid-cols-1 gap-3 sm:grid-cols-2'

export function ConfigurationSummary({
  values,
  submitting,
}: {
  values: CreateDatabaseValues
  submitting: boolean
}) {
  const engine = engines.find((e) => e.value === values.engine)
  const region = createRegions.find((r) => r.value === values.region)
  const type = instanceTypes.find((t) => t.value === values.instanceType)
  const cost = values.storageGb * storagePricePerGb
  const name = values.name.trim()

  return (
    <Panel title="Configuration Summary">
      <dl className="flex flex-col gap-4">
        <LabeledValue label="Database name">
          {name === '' ? 'Not specified' : name}
        </LabeledValue>
        <LabeledValue label="Engine">
          {engine ? `${engine.label} ${engine.version}` : '—'}
        </LabeledValue>
        <LabeledValue label="Region">{region?.label ?? '—'}</LabeledValue>
        <LabeledValue label="Instance type">{type?.label ?? '—'}</LabeledValue>
        <LabeledValue label="Storage">{values.storageGb} GB</LabeledValue>
      </dl>
      <div className="flex justify-between border-t border-rd-border pt-3 text-sm">
        <span className="text-rd-muted">Storage ({values.storageGb} GB)</span>
        <span>{formatRupiah(cost)}</span>
      </div>
      <div className="flex flex-col gap-0.5">
        <div className="flex justify-between text-sm font-semibold">
          <span>Total Cost</span>
          <span data-testid="total-cost">{formatRupiah(cost)}/month</span>
        </div>
        <p className="text-xs text-rd-muted">Billed monthly • Cancel anytime</p>
      </div>
      <Button type="submit" className="w-full" disabled={submitting}>
        <DatabaseIcon size={16} aria-hidden />
        Create Database
      </Button>
    </Panel>
  )
}

export function CreateDatabaseForm() {
  const navigate = useNavigate()
  const toast = useToast()
  const form = useForm({
    defaultValues,
    validators: { onSubmit: createDatabaseSchema },
    onSubmit: async ({ value }) => {
      toast.add({
        title: 'Database created',
        description: `${value.name.trim()} is being provisioned.`,
      })
      await navigate({ to: '/databases' })
    },
  })

  return (
    <>
      <PageHeader
        title="Create Database"
        description="Provision a managed database for your application"
        leading={
          <Link
            to="/databases"
            aria-label="Back to databases"
            className={buttonClasses({ variant: 'outline', size: 'icon-sm' })}
          >
            <CaretLeftIcon size={16} aria-hidden />
          </Link>
        }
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
          <Panel title="Database Name">
            <form.Field name="name">
              {(field) => (
                <Field
                  label="Name *"
                  name={field.name}
                  description="Only lowercase letters, numbers, hyphens, and underscores are allowed"
                  error={firstErrorMessage(field.state.meta.errors)}
                >
                  <Input
                    placeholder="my-database"
                    autoComplete="off"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                </Field>
              )}
            </form.Field>
          </Panel>

          <Panel
            title="Database Engine"
            description="Choose the database engine that fits your application needs."
          >
            <form.Field name="engine">
              {(field) => (
                <RadioGroup
                  aria-label="Database engine"
                  value={field.state.value}
                  onValueChange={field.handleChange}
                  className="grid grid-cols-1 gap-3 sm:grid-cols-3"
                >
                  {engines.map((engine) => (
                    <RadioCard key={engine.value} value={engine.value}>
                      <span className="flex flex-col gap-1">
                        <span className="flex items-center gap-2 font-medium">
                          <DatabaseIcon size={16} aria-hidden />
                          {engine.label}
                        </span>
                        <span className="text-xs text-rd-muted">
                          {engine.version}
                        </span>
                      </span>
                    </RadioCard>
                  ))}
                </RadioGroup>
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
                  value={field.state.value}
                  onValueChange={field.handleChange}
                  className={optionGrid}
                >
                  {createRegions.map((region) => (
                    <RadioCard key={region.value} value={region.value}>
                      <span className="flex w-full flex-col gap-1">
                        <span className="flex items-center gap-2 font-medium">
                          <MapPinIcon size={16} aria-hidden />
                          {region.label}
                          <span className="ml-auto text-xs font-normal text-rd-muted">
                            {region.latency}
                          </span>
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
            title="Instance Type"
            description="Choose between shared resources for cost efficiency or dedicated resources for performance isolation."
          >
            <form.Field name="instanceType">
              {(field) => (
                <RadioGroup
                  aria-label="Instance type"
                  value={field.state.value}
                  onValueChange={field.handleChange}
                  className={optionGrid}
                >
                  {instanceTypes.map((type) => (
                    <RadioCard
                      key={type.value}
                      value={type.value}
                      className="self-stretch"
                    >
                      <span className="flex flex-col gap-1 self-start">
                        <span className="font-medium">{type.label}</span>
                        <span className="text-xs text-rd-muted">
                          {type.description}
                        </span>
                      </span>
                    </RadioCard>
                  ))}
                </RadioGroup>
              )}
            </form.Field>
          </Panel>

          <Panel
            title="Storage"
            description="Select storage size for your shared database instance."
          >
            <form.Field name="storageGb">
              {(field) => (
                <>
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-sm font-medium">
                      <span>Storage Size</span>
                      <span>{field.state.value} GB</span>
                    </div>
                    <Slider
                      aria-label="Storage size in GB"
                      min={storageMin}
                      max={storageMax}
                      value={field.state.value}
                      onValueChange={field.handleChange}
                    />
                    <div className="flex justify-between text-xs text-rd-muted">
                      <span>{storageMin} GB</span>
                      <span>{storageMax} GB</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {storagePresets.map((gb) => (
                      <Button
                        key={gb}
                        size="sm"
                        variant={
                          field.state.value === gb ? 'primary' : 'outline'
                        }
                        aria-pressed={field.state.value === gb}
                        onClick={() => field.handleChange(gb)}
                      >
                        {gb} GB
                      </Button>
                    ))}
                  </div>
                  <p className="text-xs text-rd-muted">
                    Storage cost:{' '}
                    {formatRupiah(field.state.value * storagePricePerGb)}
                    /month ({formatRupiah(storagePricePerGb)} per GB/month)
                  </p>
                </>
              )}
            </form.Field>
          </Panel>
        </div>

        <aside className="w-full lg:sticky lg:top-6 lg:w-[340px] lg:shrink-0">
          <form.Subscribe
            selector={(state) => [state.values, state.isSubmitting] as const}
          >
            {([values, submitting]) => (
              <ConfigurationSummary values={values} submitting={submitting} />
            )}
          </form.Subscribe>
        </aside>
      </form>
    </>
  )
}
