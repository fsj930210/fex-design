import type { Snippet } from 'svelte'
import type { HTMLAttributes } from 'svelte/elements'

export interface TableViewportProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> {
  class?: string | undefined | null
  children?: Snippet
  height?: number | string
  overflowX?: 'auto' | 'hidden'
  overflowY?: 'auto' | 'hidden'
}
