import { Slider as BaseSlider } from '@base-ui/react/slider'

export interface SliderProps {
  value: number
  onValueChange: (value: number) => void
  min: number
  max: number
  step?: number
  'aria-label'?: string
}

export function Slider({
  value,
  onValueChange,
  min,
  max,
  step = 1,
  'aria-label': ariaLabel,
}: SliderProps) {
  return (
    <BaseSlider.Root
      value={value}
      min={min}
      max={max}
      step={step}
      onValueChange={(next) => {
        onValueChange(next)
      }}
    >
      <BaseSlider.Control className="flex h-5 w-full touch-none items-center">
        <BaseSlider.Track className="h-1.5 w-full rounded-full bg-rd-border">
          <BaseSlider.Indicator className="rounded-full bg-rd-text" />
          <BaseSlider.Thumb
            aria-label={ariaLabel}
            className="size-4 rounded-full border-2 border-rd-text bg-rd-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rd-accent"
          />
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  )
}
