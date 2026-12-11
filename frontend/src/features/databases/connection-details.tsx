import {
  CopyIcon,
  EyeIcon,
  EyeSlashIcon,
  WarningIcon,
} from '@phosphor-icons/react'
import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { Button, useToast } from '#/components/ui'
import { cn } from '#/lib/cn'
import { connectionUrl, databaseHost } from './data'
import type { Database } from './data'

const mask = '••••••••'

/** Read-only value box with a trailing icon button (copy / reveal). */
function ValueField({
  label,
  value,
  action,
  mono = false,
}: {
  label: string
  value: string
  action: ReactNode
  mono?: boolean
}) {
  const id = useId()
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <span id={id} className="text-sm font-medium text-rd-text">
        {label}
      </span>
      <div className="flex h-9 items-center gap-2 rounded-lg border border-rd-border pr-1 pl-3">
        <output
          aria-labelledby={id}
          className={cn(
            'min-w-0 flex-1 truncate text-rd-text',
            mono ? 'font-mono text-[13px]' : 'text-sm',
          )}
        >
          {value}
        </output>
        {action}
      </div>
    </div>
  )
}

export function ConnectionDetails({ db }: { db: Database }) {
  const toast = useToast()
  const [reveal, setReveal] = useState(false)

  const copy = (label: string, value: string) => {
    navigator.clipboard.writeText(value).then(
      () => toast.add({ title: `${label} copied to clipboard` }),
      () => toast.add({ title: `Could not copy ${label.toLowerCase()}` }),
    )
  }

  const copyButton = (label: string, value: string) => (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={`Copy ${label.toLowerCase()}`}
      onClick={() => copy(label, value)}
    >
      <CopyIcon size={16} className="text-rd-muted" aria-hidden />
    </Button>
  )

  const url = connectionUrl(db, db.password)
  const pairs = [
    [
      { label: 'Host', value: databaseHost(db) },
      { label: 'Port', value: String(db.port) },
    ],
    [
      { label: 'Username', value: db.username },
      { label: 'Database', value: db.database },
    ],
  ] as const

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-rd-border bg-rd-card p-5 text-rd-text sm:p-6">
      <header className="flex flex-col gap-1">
        <h2 className="text-base font-semibold">Connection Details</h2>
        <p className="text-sm text-rd-muted">
          Use these credentials to connect your application to the database.
        </p>
      </header>

      <ValueField
        label="Connection URL"
        mono
        value={reveal ? url : connectionUrl(db, mask)}
        action={copyButton('Connection URL', url)}
      />
      {pairs.map((row) => (
        <div
          key={row[0].label}
          className="flex flex-col gap-4 sm:flex-row sm:gap-4"
        >
          {row.map((item) => (
            <ValueField
              key={item.label}
              label={item.label}
              value={item.value}
              action={copyButton(item.label, item.value)}
            />
          ))}
        </div>
      ))}
      <ValueField
        label="Password"
        value={reveal ? db.password : mask}
        action={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={reveal ? 'Hide password' : 'Show password'}
            aria-pressed={reveal}
            onClick={() => setReveal((on) => !on)}
          >
            {reveal ? (
              <EyeSlashIcon size={16} className="text-rd-muted" aria-hidden />
            ) : (
              <EyeIcon size={16} className="text-rd-muted" aria-hidden />
            )}
          </Button>
        }
      />

      <div
        role="note"
        className="flex items-start gap-2.5 rounded-[10px] bg-rd-warn-bg p-3 text-sm text-rd-warn sm:items-center"
      >
        <WarningIcon
          size={16}
          className="mt-0.5 shrink-0 sm:mt-0"
          aria-hidden
        />
        <p>
          Keep your credentials secure. Never share your password or commit it
          to version control.
        </p>
      </div>
    </section>
  )
}
