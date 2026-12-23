import { tableHeaderHeightProperty, useTableHeaderOffset } from './helpers/use-table-header-offset'
import { cn } from '@fex-design/utils'
import {
  useCallback,
  useMemo,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import {
  ScrollbarBar,
  ScrollbarRoot,
  ScrollbarThumb,
  ScrollbarTrack,
  ScrollbarViewport,
} from '../scrollbar'
import { TableScrollContext, type TableScrollToOptions } from './helpers/table-scroll-context'

export interface TableViewportProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  children?: ReactNode
  height?: CSSProperties['height']
  overflowX?: 'auto' | 'hidden'
  overflowY?: 'auto' | 'hidden'
}

export function TableViewport({
  children,
  height,
  overflowX = 'auto',
  overflowY = 'auto',
  className,
  style,
  ...props
}: TableViewportProps) {
  const rootRef = useTableHeaderOffset<HTMLDivElement>()
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null)
  const scrollTo = useCallback(
    (options: TableScrollToOptions) => {
      viewport?.scrollTo(options)
    },
    [viewport],
  )
  const scrollContext = useMemo(() => ({ element: viewport, scrollTo }), [viewport, scrollTo])
  return (
    <ScrollbarRoot
      ref={rootRef}
      {...props}
      data-slot="table-viewport"
      overflow={{ x: overflowX, y: overflowY }}
      className={cn('relative', className)}
      style={{ ...style, ...(height === undefined ? {} : { height }) }}
    >
      <ScrollbarViewport ref={setViewport} className="h-full w-full">
        <TableScrollContext value={scrollContext}>{children}</TableScrollContext>
      </ScrollbarViewport>
      {/* Bars must clear the sticky header (z-30) and pinned cells (z-20), and the vertical bar
          starts below the header instead of riding over its labels. */}
      <ScrollbarBar axis="x" className="z-40">
        <ScrollbarTrack axis="x">
          <ScrollbarThumb axis="x" />
        </ScrollbarTrack>
      </ScrollbarBar>
      <ScrollbarBar
        axis="y"
        className="z-40"
        style={{ top: `var(${tableHeaderHeightProperty}, 0px)` }}
      >
        <ScrollbarTrack axis="y">
          <ScrollbarThumb axis="y" />
        </ScrollbarTrack>
      </ScrollbarBar>
    </ScrollbarRoot>
  )
}
