import type { Header, TableFeatures } from '@tanstack/table-core'
import { autoSizeColumns, type ColumnAutoSizeOptions } from '@fex-design/core/table/column-auto-size'
import {
  tableColumnResizeHandleClassName,
  tableColumnResizePreviewClassName,
  tableColumnResizePreviewLabelClassName,
} from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { createMemo, createSignal, Show, splitProps, type JSX } from 'solid-js'

export interface TableColumnResizeHandleProps<TFeatures extends TableFeatures> extends Omit<
  JSX.HTMLAttributes<HTMLSpanElement>,
  'onMouseDown' | 'onTouchStart' | 'onDblClick'
> {
  header: Header<TFeatures, any>
  label?: string
  onResizeStart?: (header: Header<TFeatures, any>) => void
  onResizeEnd?: (header: Header<TFeatures, any>) => void
  /** 双击时覆盖默认 core autosize；不传则量内容并把列宽设为刚好装下。 */
  onDoubleClickAutoSize?: (header: Header<TFeatures, any>) => void
  /** 透传给 core 测量器。 */
  autoSizeOptions?: ColumnAutoSizeOptions | undefined
}

type ColumnResizingSnapshot = {
  startSize?: number | null
  deltaOffset?: number | null
  deltaPercentage?: number | null
  columnSizingStart?: [string, number][]
}

// 与 TanStack 的提交公式保持一致：所有叶列按同一个 deltaPercentage 缩放。
// onEnd 模式下 deltaOffset / deltaPercentage 在拖动中持续更新，但 columnSizing
// 要到松手才提交，所以预览值只能从这里算。
function getPreviewSize(column: Record<string, any>, state: ColumnResizingSnapshot) {
  const start =
    state.columnSizingStart?.find(([id]) => id === column.id)?.[1] ??
    state.startSize ??
    column.getSize?.()
  if (typeof start !== 'number') return null
  const raw = start * (1 + (state.deltaPercentage ?? 0))
  const min = column.columnDef?.minSize ?? 20
  const max = column.columnDef?.maxSize ?? Number.MAX_SAFE_INTEGER
  return { start, size: Math.round(Math.min(Math.max(raw, min), max)) }
}

type GuideRect = { top: number; height: number; boundaryX: number }
type SpanEvent = MouseEvent & { currentTarget: HTMLSpanElement; target: Element }
type SpanTouchEvent = TouchEvent & { currentTarget: HTMLSpanElement; target: Element }

export function TableColumnResizeHandle<TFeatures extends TableFeatures>(
  props: TableColumnResizeHandleProps<TFeatures>,
) {
  const [local, rest] = splitProps(props, [
    'header',
    'label',
    'class',
    'onResizeStart',
    'onResizeEnd',
    'onDoubleClickAutoSize',
    'autoSizeOptions',
  ])
  const [guide, setGuide] = createSignal<GuideRect | null>(null)
  const api = () =>
    local.header as Header<TFeatures, any> & {
      column: Record<string, any>
      getResizeHandler?: () => (event: any) => void
    }
  const resizing = () => api().column.getIsResizing?.() ?? false
  const canResize = () => api().column.getCanResize?.() === true && Boolean(api().getResizeHandler)

  const previewInfo = createMemo(() => {
    if (!canResize() || !resizing()) return null
    const table = (api().column as any).table
    const state: ColumnResizingSnapshot | undefined = table?.atoms?.columnResizing?.get?.()
    if (!state || table?.options?.columnResizeMode !== 'onEnd') return null
    const preview = getPreviewSize(api().column, state)
    const guideRect = guide()
    if (!preview || !guideRect) return null
    const rtl = table?.options?.columnResizeDirection === 'rtl'
    return {
      left:
        guideRect.boundaryX +
        (rtl ? -(preview.size - preview.start) : preview.size - preview.start),
      top: guideRect.top,
      height: guideRect.height,
      size: preview.size,
    }
  })

  const start = (event: SpanEvent | SpanTouchEvent) => {
    // 参考线用 fixed 定位贯穿表头与表体：拖动开始时记录表格视口范围和列边界。
    const element = event.currentTarget
    const tableRect = element.closest('table')?.getBoundingClientRect()
    const handleRect = element.getBoundingClientRect()
    const table = (api().column as any).table
    const rtl = table?.options?.columnResizeDirection === 'rtl'
    if (tableRect) {
      setGuide({
        top: tableRect.top,
        height: tableRect.height,
        boundaryX: rtl ? handleRect.left : handleRect.right,
      })
    }
    local.onResizeStart?.(local.header)
    api().getResizeHandler!()(event)
  }

  return (
    <Show when={canResize()}>
      <span
        {...rest}
        role="separator"
        tabIndex={0}
        aria-label={local.label ?? 'Resize column'}
        aria-orientation="vertical"
        data-resizing={resizing() || undefined}
        class={cn(tableColumnResizeHandleClassName, local.class)}
        onDblClick={() => {
          if (local.onDoubleClickAutoSize) {
            local.onDoubleClickAutoSize(local.header)
            return
          }
          const table = (api().column as any).table
          if (table) {
            autoSizeColumns(table as any, [api().column as any], local.autoSizeOptions)
          } else {
            api().column.resetSize?.()
          }
        }}
        onMouseDown={start}
        onMouseUp={() => local.onResizeEnd?.(local.header)}
        onTouchStart={start}
        onTouchEnd={() => local.onResizeEnd?.(local.header)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            local.onResizeEnd?.(local.header)
          }
        }}
      >
        <Show when={previewInfo()}>
          {(info) => (
            <span
              data-slot="table-column-resize-preview"
              class={tableColumnResizePreviewClassName}
              style={{ left: `${info().left}px`, top: `${info().top}px`, height: `${info().height}px` }}
              aria-hidden="true"
            >
              <span class={tableColumnResizePreviewLabelClassName}>{info().size}px</span>
            </span>
          )}
        </Show>
      </span>
    </Show>
  )
}
