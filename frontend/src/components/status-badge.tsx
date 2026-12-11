import { cn } from '#/lib/cn'

export type Tone = 'ok' | 'warn' | 'err' | 'info' | 'neutral'

const dot: Record<Tone, string> = {
  ok: 'bg-rd-ok',
  warn: 'bg-rd-warn',
  err: 'bg-rd-err',
  info: 'bg-rd-info',
  neutral: 'bg-rd-muted',
}

const pill: Record<Tone, string> = {
  ok: 'bg-rd-ok-bg text-rd-ok',
  warn: 'bg-rd-warn-bg text-rd-warn',
  err: 'bg-rd-err-bg text-rd-err',
  info: 'bg-rd-info-bg text-rd-info',
  neutral: 'bg-rd-neutral-bg text-rd-muted',
}

/** Coloured dot + label (table status cells). */
export function StatusDot({
  tone,
  label,
  className,
}: {
  tone: Tone
  label: string
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 text-xs font-medium text-rd-text',
        className,
      )}
    >
      <span aria-hidden className={cn('size-2 rounded-full', dot[tone])} />
      {label}
    </span>
  )
}

/** Tinted pill (detail headers, "Needs attention" list). */
export function StatusPill({
  tone,
  label,
  className,
}: {
  tone: Tone
  label: string
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex h-[22px] items-center gap-1.5 rounded-md px-2 text-xs font-medium whitespace-nowrap',
        pill[tone],
        className,
      )}
    >
      <span aria-hidden className={cn('size-1.5 rounded-full', dot[tone])} />
      {label}
    </span>
  )
}
