import { GoogleLogoIcon } from '@phosphor-icons/react'
import { useNavigate } from '@tanstack/react-router'
import { Button } from '#/components/ui'

/** Demo: no OAuth yet, it goes straight to the dashboard. */
export function GoogleButton({ label }: { label: string }) {
  const navigate = useNavigate()
  return (
    <Button
      variant="outline"
      size="lg"
      className="w-full"
      onClick={() => void navigate({ to: '/dashboard' })}
    >
      <GoogleLogoIcon size={16} aria-hidden />
      {label}
    </Button>
  )
}
