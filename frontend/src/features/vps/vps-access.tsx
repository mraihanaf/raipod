import {
  CopyIcon,
  EyeIcon,
  EyeSlashIcon,
  GlobeSimpleIcon,
  LockKeyIcon,
  UserIcon,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Button, Field, Input, useToast } from '#/components/ui'
import type { Vps } from './data'
import { Panel } from '#/components/panel'

/** "VPS Access Information" card. Router-free. */
export function VpsAccess({ server }: { server: Vps }) {
  const toast = useToast()
  const [revealed, setRevealed] = useState(false)

  const copy = (label: string, text: string) => {
    navigator.clipboard.writeText(text).then(
      () => toast.add({ title: `${label} copied` }),
      () => toast.add({ title: 'Could not copy to clipboard' }),
    )
  }

  return (
    <Panel title="VPS Access Information">
      <ReadonlyField
        label="IP Address"
        icon={GlobeSimpleIcon}
        value={server.ip}
        action={
          <TrailingButton
            label="Copy IP address"
            onClick={() => copy('IP address', server.ip)}
          >
            <CopyIcon size={16} aria-hidden />
          </TrailingButton>
        }
      />
      <ReadonlyField
        label="Username"
        icon={UserIcon}
        value={server.username}
        action={
          <TrailingButton
            label="Copy username"
            onClick={() => copy('Username', server.username)}
          >
            <CopyIcon size={16} aria-hidden />
          </TrailingButton>
        }
      />
      <ReadonlyField
        label="Password"
        icon={LockKeyIcon}
        value={revealed ? server.password : '••••••••••••'}
        action={
          <TrailingButton
            label={revealed ? 'Hide password' : 'Show password'}
            onClick={() => setRevealed((r) => !r)}
          >
            {revealed ? (
              <EyeSlashIcon size={16} aria-hidden />
            ) : (
              <EyeIcon size={16} aria-hidden />
            )}
          </TrailingButton>
        }
      />
    </Panel>
  )
}

function ReadonlyField({
  label,
  icon: FieldIcon,
  value,
  action,
}: {
  label: string
  icon: Icon
  value: string
  action: ReactNode
}) {
  return (
    <Field label={label}>
      <div className="relative">
        <FieldIcon
          size={16}
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-rd-muted"
        />
        <Input readOnly value={value} className="pr-11 pl-9" />
        <div className="absolute top-1/2 right-1.5 -translate-y-1/2">
          {action}
        </div>
      </div>
    </Field>
  )
}

function TrailingButton({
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
