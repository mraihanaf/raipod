import { cn } from '#/lib/cn'

/** Tiny inline line chart for metric cards. `points` are 0–100. */
export function Sparkline({
  points,
  className,
}: {
  points: ReadonlyArray<number>
  className?: string
}) {
  const width = 200
  const height = 48
  const step = points.length > 1 ? width / (points.length - 1) : width
  const d = points
    .map(
      (p, i) =>
        `${i === 0 ? 'M' : 'L'}${Math.round(i * step)},${Math.round(height - (p / 100) * height)}`,
    )
    .join(' ')
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden
      className={cn('h-12 w-full text-rd-muted', className)}
    >
      <path
        d={`${d} L${width},${height} L0,${height} Z`}
        fill="currentColor"
        fillOpacity={0.12}
        stroke="none"
      />
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
      />
    </svg>
  )
}
