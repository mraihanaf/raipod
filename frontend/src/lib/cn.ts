import { extendTailwindMerge } from 'tailwind-merge'

const twMerge = extendTailwindMerge({
  extend: { theme: { color: [(value: string) => value.startsWith('rd-')] } },
})

/** Join class names, skipping falsy values; later Tailwind classes win over earlier conflicting ones. */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return twMerge(parts)
}
