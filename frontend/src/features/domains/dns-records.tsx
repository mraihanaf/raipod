import {
  CopyIcon,
  PencilSimpleIcon,
  PlusIcon,
  TrashIcon,
} from '@phosphor-icons/react'
import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { DataTable, Td, Th } from '#/components/data-table'
import { EmptyState } from '#/components/states'
import { Button, Field, Input, Select, useToast } from '#/components/ui'
import { firstErrorMessage } from '#/lib/forms'
import { demoDnsRecords, dnsRecordTypes } from './data'
import type { DnsRecord } from './data'
import { Panel } from '#/components/panel'
import { dnsRecordFormSchema } from './schemas'
import type { DnsRecordFormValues } from './schemas'

const typeOptions = dnsRecordTypes.map((type) => ({ value: type, label: type }))

const defaultValues: DnsRecordFormValues = {
  type: 'A',
  name: '@',
  value: '',
}

/** "Add DNS Record" form + records table. Router-free; records live in local state. */
export function DnsRecords({ domain }: { domain: string }) {
  const toast = useToast()
  const [records, setRecords] = useState<Array<DnsRecord>>(() =>
    demoDnsRecords(domain),
  )
  const [nextId, setNextId] = useState(100)

  const form = useForm({
    defaultValues,
    validators: { onSubmit: dnsRecordFormSchema },
    onSubmit: ({ value, formApi }) => {
      setRecords((prev) => [
        ...prev,
        {
          id: String(nextId),
          type: value.type,
          name: value.name.trim(),
          value: value.value.trim(),
          ttl: 'Auto',
        },
      ])
      setNextId((id) => id + 1)
      toast.add({ title: `${value.type} record added` })
      formApi.reset()
    },
  })

  const copy = (record: DnsRecord) => {
    navigator.clipboard.writeText(record.value).then(
      () => toast.add({ title: 'Value copied' }),
      () => toast.add({ title: 'Could not copy to clipboard' }),
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <Panel title="Add DNS Record">
        <form
          noValidate
          className="flex flex-col gap-3 sm:flex-row sm:items-start"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <form.Field name="type">
            {(field) => (
              <Field label="Type" name={field.name} className="sm:w-[120px]">
                <Select
                  aria-label="Type"
                  value={field.state.value}
                  onValueChange={field.handleChange}
                  options={typeOptions}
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
                className="min-w-0 flex-1"
              >
                <Input
                  placeholder="@"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              </Field>
            )}
          </form.Field>
          <form.Field name="value">
            {(field) => (
              <Field
                label="Value"
                name={field.name}
                error={firstErrorMessage(field.state.meta.errors)}
                className="min-w-0 flex-1"
              >
                <Input
                  placeholder="103.0.0.1"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              </Field>
            )}
          </form.Field>
          <Button type="submit" size="lg" className="sm:mt-7">
            <PlusIcon size={16} aria-hidden />
            Add
          </Button>
        </form>
      </Panel>

      <Panel
        title="DNS Records"
        description={`${records.length} records configured for ${domain}`}
      >
        {records.length === 0 ? (
          <EmptyState title="No DNS records">
            Add a record above to point this domain somewhere.
          </EmptyState>
        ) : (
          <DataTable minWidth="min-w-[640px]">
            <thead>
              <tr>
                <Th className="w-[90px]">Type</Th>
                <Th className="w-[120px]">Name</Th>
                <Th>Value</Th>
                <Th className="w-[100px]">TTL</Th>
                <Th className="w-[110px]">Action</Th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id}>
                  <Td className="text-xs font-medium">{record.type}</Td>
                  <Td>{record.name}</Td>
                  <Td>
                    <span className="font-mono text-[13px] break-all text-rd-muted">
                      {record.value}
                    </span>
                  </Td>
                  <Td>
                    <span className="text-rd-muted">{record.ttl}</span>
                  </Td>
                  <Td>
                    <div className="flex items-center gap-1">
                      <IconAction
                        label={`Copy ${record.type} ${record.name} value`}
                        onClick={() => copy(record)}
                      >
                        <CopyIcon size={16} aria-hidden />
                      </IconAction>
                      <IconAction
                        label={`Edit ${record.type} ${record.name} record`}
                        onClick={() =>
                          toast.add({
                            title: `Editing ${record.type} ${record.name}`,
                          })
                        }
                      >
                        <PencilSimpleIcon size={16} aria-hidden />
                      </IconAction>
                      <IconAction
                        label={`Delete ${record.type} ${record.name} record`}
                        onClick={() => {
                          setRecords((prev) =>
                            prev.filter((r) => r.id !== record.id),
                          )
                          toast.add({ title: `${record.type} record deleted` })
                        }}
                      >
                        <TrashIcon size={16} aria-hidden />
                      </IconAction>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Panel>
    </div>
  )
}

function IconAction({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: ReactNode
}) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <span className="text-rd-muted">{children}</span>
    </Button>
  )
}
