import { CaretLeftIcon } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import type { LinkProps } from '@tanstack/react-router'
import { buttonClasses } from '#/components/ui'

/** 32px outline back button shown before a page title. */
export function BackButton({
  to,
  label,
}: {
  to: NonNullable<LinkProps['to']>
  label: string
}) {
  return (
    <Link
      to={to}
      aria-label={label}
      className={buttonClasses({
        variant: 'outline',
        size: 'icon-sm',
        className: 'mt-0.5',
      })}
    >
      <CaretLeftIcon size={16} aria-hidden />
    </Link>
  )
}
