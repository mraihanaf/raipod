import {
  GlobeIcon,
  LockSimpleIcon,
  PlusIcon,
  RocketLaunchIcon,
  TrashIcon,
} from '@phosphor-icons/react'
import { useForm } from '@tanstack/react-form'
import type { ReactNode } from 'react'
import {
  Button,
  Field,
  Input,
  RadioCard,
  RadioGroup,
  Slider,
} from '#/components/ui'
import { firstErrorMessage } from '#/lib/forms'
import { formatRupiah } from './data'
import { Panel, PanelHeader } from '#/components/panel'
import {
  deployContainerSchema,
  estimateMonthlyCost,
  imageTypeLabels,
} from './schemas'
import type { DeployContainerValues, ImageType } from './schemas'

const defaultValues: DeployContainerValues = {
  name: '',
  imageType: 'public',
  image: 'nginx',
  cpu: 1,
  memory: 1,
  port: '80',
  volumes: [],
}

const imageTypeOptions = [
  { value: 'public', icon: GlobeIcon },
  { value: 'private', icon: LockSimpleIcon },
] as const satisfies ReadonlyArray<{ value: ImageType; icon: unknown }>

const imageHints: Record<ImageType, string> = {
  public: 'Enter a public Docker image (e.g., nginx, node:18, python:3.9)',
  private:
    'Enter the full image path from your private registry (e.g., registry.example.com/app:1.0)',
}

function ResourceSlider({
  label,
  value,
  min,
  max,
  format,
  formatRange = String,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  format: (value: number) => string
  /** Min/max captions under the track. */
  formatRange?: (value: number) => string
  onChange: (value: number) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between gap-3 text-sm font-medium">
        <span>{label}</span>
        <span>{format(value)}</span>
      </div>
      <Slider
        aria-label={label}
        value={value}
        min={min}
        max={max}
        onValueChange={onChange}
      />
      <div className="flex justify-between text-xs text-rd-muted">
        <span>{formatRange(min)}</span>
        <span>{formatRange(max)}</span>
      </div>
    </div>
  )
}

function SummaryItem({
  label,
  value,
  sub,
}: {
  label: string
  value: ReactNode
  sub?: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="text-xs font-medium text-rd-muted uppercase">
        {label}
      </span>
      <span className="truncate text-sm font-medium">{value}</span>
      {sub ? <span className="text-xs text-rd-muted">{sub}</span> : null}
    </div>
  )
}

/** Live summary of the form values; also holds the submit button. */
export function DeploymentSummary({
  values,
  submitting = false,
}: {
  values: DeployContainerValues
  submitting?: boolean
}) {
  const name = values.name.trim()
  const image = values.image.trim()
  const volumeCount = values.volumes.length
  return (
    <Panel>
      <PanelHeader title="Deployment Summary" />
      <SummaryItem
        label="Container Name"
        value={name === '' ? 'Not specified' : name}
      />
      <SummaryItem
        label="Container Image"
        value={image === '' ? 'Not specified' : image}
        sub={imageTypeLabels[values.imageType]}
      />
      <SummaryItem
        label="Resources"
        value={`CPU: ${values.cpu} ${values.cpu === 1 ? 'core' : 'cores'}`}
        sub={`Memory: ${values.memory} GB`}
      />
      <SummaryItem
        label="Network"
        value={`Port: ${values.port === '' ? '-' : values.port}`}
      />
      {volumeCount > 0 ? (
        <SummaryItem
          label="Volumes"
          value={`${volumeCount} ${volumeCount === 1 ? 'volume' : 'volumes'}`}
        />
      ) : null}
      <div className="flex items-center justify-between gap-3 border-t border-rd-border pt-3 text-sm">
        <span className="text-rd-muted">Estimated Cost</span>
        <span className="font-semibold" data-testid="estimated-cost">
          {formatRupiah(estimateMonthlyCost(values))}/month
        </span>
      </div>
      <Button type="submit" className="w-full" disabled={submitting}>
        <RocketLaunchIcon size={16} aria-hidden />
        Deploy Container
      </Button>
    </Panel>
  )
}

export function DeployContainerForm({
  onDeployed,
}: {
  onDeployed: (values: DeployContainerValues) => void
}) {
  const form = useForm({
    defaultValues,
    validators: { onSubmit: deployContainerSchema },
    onSubmit: ({ value }) => onDeployed(value),
  })

  return (
    <form
      noValidate
      aria-label="Deploy container"
      className="flex flex-col gap-6 lg:flex-row lg:items-start"
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        void form.handleSubmit()
      }}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <Panel>
          <PanelHeader title="Container Configuration" />
          <form.Field name="name">
            {(field) => (
              <Field
                label="Container Name *"
                name={field.name}
                description="Only lowercase letters, numbers, and hyphens are allowed"
                error={firstErrorMessage(field.state.meta.errors)}
              >
                <Input
                  placeholder="my-web-app"
                  autoComplete="off"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              </Field>
            )}
          </form.Field>
        </Panel>

        <Panel>
          <PanelHeader title="Container Image" />
          <form.Field name="imageType">
            {(field) => (
              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium text-rd-text">
                  Image Type
                </span>
                <RadioGroup
                  aria-label="Image Type"
                  value={field.state.value}
                  onValueChange={field.handleChange}
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                >
                  {imageTypeOptions.map(({ value, icon: OptionIcon }) => (
                    <RadioCard key={value} value={value} className="p-4">
                      <OptionIcon size={16} aria-hidden />
                      <span className="font-medium">
                        {imageTypeLabels[value]}
                      </span>
                    </RadioCard>
                  ))}
                </RadioGroup>
              </div>
            )}
          </form.Field>
          <form.Subscribe selector={(state) => state.values.imageType}>
            {(imageType) => (
              <form.Field name="image">
                {(field) => (
                  <Field
                    label="Image Name"
                    name={field.name}
                    description={imageHints[imageType]}
                    error={firstErrorMessage(field.state.meta.errors)}
                  >
                    <Input
                      autoComplete="off"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                  </Field>
                )}
              </form.Field>
            )}
          </form.Subscribe>
        </Panel>

        <Panel>
          <PanelHeader title="Resource Configuration" />
          <form.Field name="cpu">
            {(field) => (
              <ResourceSlider
                label="CPU Cores (Minimum 1 Core)"
                value={field.state.value}
                min={1}
                max={4}
                format={(n) => `${n} ${n === 1 ? 'Core' : 'Cores'}`}
                onChange={field.handleChange}
              />
            )}
          </form.Field>
          <form.Field name="memory">
            {(field) => (
              <ResourceSlider
                label="Memory (Minimum 1 GB)"
                value={field.state.value}
                min={1}
                max={8}
                format={(n) => `${n} GB`}
                formatRange={(n) => `${n} GB`}
                onChange={field.handleChange}
              />
            )}
          </form.Field>
        </Panel>

        <Panel>
          <PanelHeader
            title="Network Configuration"
            description="Configure the port that your application will expose."
          />
          <form.Field name="port">
            {(field) => (
              <Field
                label="Container Port"
                name={field.name}
                description="The port number that your application listens on (e.g., 80 for HTTP, 3000 for Node.js)"
                error={firstErrorMessage(field.state.meta.errors)}
                className="w-full sm:max-w-[220px]"
              >
                <Input
                  inputMode="numeric"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              </Field>
            )}
          </form.Field>
        </Panel>

        <Panel>
          <PanelHeader
            title="Volume Mounts (Optional)"
            description="Add persistent storage volumes to your container. First 1GB is free, then Rp 10,000 per additional GB/month."
          />
          <form.Field name="volumes" mode="array">
            {(volumes) => (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium">Volumes</span>
                  <Button
                    variant="outline"
                    onClick={() =>
                      volumes.pushValue({
                        name: `volume-${volumes.state.value.length + 1}`,
                        mountPath: '/data',
                        sizeGb: 1,
                      })
                    }
                  >
                    <PlusIcon size={16} aria-hidden />
                    Add Volume
                  </Button>
                </div>
                {volumes.state.value.length === 0 ? (
                  <p className="text-sm text-rd-muted">No volumes configured</p>
                ) : (
                  volumes.state.value.map((_, index) => (
                    <div
                      // Volumes have no stable id; position is the identity here.
                      key={index}
                      className="grid grid-cols-1 gap-3 rounded-xl border border-rd-border p-4 sm:grid-cols-[1fr_1fr_96px_auto] sm:items-start"
                    >
                      <form.Field name={`volumes[${index}].name`}>
                        {(field) => (
                          <Field
                            label="Name"
                            name={field.name}
                            error={firstErrorMessage(field.state.meta.errors)}
                          >
                            <Input
                              value={field.state.value}
                              onBlur={field.handleBlur}
                              onChange={(event) =>
                                field.handleChange(event.target.value)
                              }
                            />
                          </Field>
                        )}
                      </form.Field>
                      <form.Field name={`volumes[${index}].mountPath`}>
                        {(field) => (
                          <Field
                            label="Mount Path"
                            name={field.name}
                            error={firstErrorMessage(field.state.meta.errors)}
                          >
                            <Input
                              value={field.state.value}
                              onBlur={field.handleBlur}
                              onChange={(event) =>
                                field.handleChange(event.target.value)
                              }
                            />
                          </Field>
                        )}
                      </form.Field>
                      <form.Field name={`volumes[${index}].sizeGb`}>
                        {(field) => (
                          <Field
                            label="Size (GB)"
                            name={field.name}
                            error={firstErrorMessage(field.state.meta.errors)}
                          >
                            <Input
                              type="number"
                              min={1}
                              max={100}
                              value={
                                Number.isFinite(field.state.value)
                                  ? field.state.value
                                  : ''
                              }
                              onBlur={field.handleBlur}
                              onChange={(event) =>
                                field.handleChange(event.target.valueAsNumber)
                              }
                            />
                          </Field>
                        )}
                      </form.Field>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove volume ${index + 1}`}
                        className="sm:mt-7"
                        onClick={() => volumes.removeValue(index)}
                      >
                        <TrashIcon size={16} aria-hidden />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            )}
          </form.Field>
        </Panel>
      </div>

      <div className="w-full lg:sticky lg:top-6 lg:w-[340px] lg:shrink-0">
        <form.Subscribe
          selector={(state) => [state.values, state.isSubmitting] as const}
        >
          {([values, isSubmitting]) => (
            <DeploymentSummary values={values} submitting={isSubmitting} />
          )}
        </form.Subscribe>
      </div>
    </form>
  )
}
