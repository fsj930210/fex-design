import { cn } from '@fex-design/utils'
import { createSignal, splitProps, type JSX } from 'solid-js'
import {
  ScrollbarBar,
  ScrollbarRoot,
  ScrollbarThumb,
  ScrollbarTrack,
  ScrollbarViewport,
} from '../scrollbar'
import { mergeStyle } from '../../primitives/merge-style'
import {
  TableScrollContext,
  type TableScrollContextValue,
  type TableScrollToOptions,
} from './helpers/table-scroll-context'
import { tableHeaderHeightProperty, useTableHeaderOffset } from './helpers/use-table-header-offset'

export interface TableViewportProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, 'children'> {
  children?: JSX.Element
  height?: JSX.CSSProperties['height']
  overflowX?: 'auto' | 'hidden'
  overflowY?: 'auto' | 'hidden'
}

export function TableViewport(props: TableViewportProps) {
  const [local, rest] = splitProps(props, [
    'children',
    'height',
    'overflowX',
    'overflowY',
    'class',
    'style',
    'ref',
  ])
  const rootRef = useTableHeaderOffset<HTMLDivElement>()
  const attachRoot = (element: HTMLDivElement) => {
    rootRef(element)
    if (typeof local.ref === 'function') local.ref(element)
  }
  const [viewport, setViewport] = createSignal<HTMLDivElement | null>(null)
  const attachViewport = (element: HTMLDivElement | null) => setViewport(element)
  const scrollContext: TableScrollContextValue = {
    get element() {
      return viewport()
    },
    scrollTo: (options: TableScrollToOptions) => {
      viewport()?.scrollTo(options)
    },
  }
  return (
    <ScrollbarRoot
      {...rest}
      ref={attachRoot}
      data-slot="table-viewport"
      overflow={{ x: local.overflowX ?? 'auto', y: local.overflowY ?? 'auto' }}
      class={cn('relative', local.class)}
      style={mergeStyle(
        local.style,
        local.height === undefined ? undefined : { height: local.height },
      )}
    >
      <ScrollbarViewport ref={attachViewport} class="h-full w-full">
        <TableScrollContext.Provider value={scrollContext}>
          {local.children}
        </TableScrollContext.Provider>
      </ScrollbarViewport>
      {/* Bars must clear the sticky header (z-30) and pinned cells (z-20), and the vertical bar
          starts below the header instead of riding over its labels. */}
      <ScrollbarBar axis="x" class="z-40">
        <ScrollbarTrack axis="x">
          <ScrollbarThumb axis="x" />
        </ScrollbarTrack>
      </ScrollbarBar>
      <ScrollbarBar
        axis="y"
        class="z-40"
        style={{ top: `var(${tableHeaderHeightProperty}, 0px)` }}
      >
        <ScrollbarTrack axis="y">
          <ScrollbarThumb axis="y" />
        </ScrollbarTrack>
      </ScrollbarBar>
    </ScrollbarRoot>
  )
}
