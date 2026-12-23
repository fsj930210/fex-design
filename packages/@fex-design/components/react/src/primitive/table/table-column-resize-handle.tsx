import type { Header, TableFeatures } from '@tanstack/react-table'
import { autoSizeColumns, type ColumnAutoSizeOptions } from '@fex-design/core/table/column-auto-size'
import { useState, type HTMLAttributes, type MouseEvent, type TouchEvent } from 'react'
import {
  tableColumnResizeHandleClassName,
  tableColumnResizePreviewClassName,
  tableColumnResizePreviewLabelClassName,
} from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'

export interface TableColumnResizeHandleProps<TFeatures extends TableFeatures> extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  'onMouseDown' | 'onTouchStart' | 'onDoubleClick'
> {
  header: Header<TFeatures, any>
  label?: string
  onResizeStart?: (header: Header<TFeatures, any>) => void
  onResizeEnd?: (header: Header<TFeatures, any>) => void
  /** 双击时覆盖默认 core autosize；不传则量内容并把列宽设为刚好装下。 */
  onDoubleClickAutoSize?: (header: Header<TFeatures, any>) => void
  /** 透传给 core 测量器。 */
  autoSizeOptions?: ColumnAutoSizeOptions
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

export function TableColumnResizeHandle<TFeatures extends TableFeatures>({
  header,
  label = 'Resize column',
  className,
  onResizeStart,
  onResizeEnd,
  onDoubleClickAutoSize,
  autoSizeOptions,
  ...props
}: TableColumnResizeHandleProps<TFeatures>) {
  const [guide, setGuide] = useState<GuideRect | null>(null)
  const api = header as Header<TFeatures, any> & {
    column: Record<string, any>
    getResizeHandler?: () => (event: any) => void
  }
  // 未注册 columnResizingFeature 时 TanStack 不会挂载这些方法，
  // 公共表格示例复用同一个 RenderTable，不能因为某个示例没开 sizing 就抛错。
  if (api.column.getCanResize?.() !== true || !api.getResizeHandler) return null
  const resizing = api.column.getIsResizing?.() ?? false
  const table = (api.column as any).table
  const state: ColumnResizingSnapshot | undefined = table?.atoms?.columnResizing?.get?.()
  const isOnEnd = table?.options?.columnResizeMode === 'onEnd'
  const preview = resizing && isOnEnd && state ? getPreviewSize(api.column, state) : null
  const rtl = table?.options?.columnResizeDirection === 'rtl'
  const start = (event: MouseEvent<HTMLSpanElement> | TouchEvent<HTMLSpanElement>) => {
    // 参考线用 fixed 定位贯穿表头与表体：拖动开始时记录表格视口范围和列边界。
    const element = event.currentTarget
    const tableRect = element.closest('table')?.getBoundingClientRect()
    const handleRect = element.getBoundingClientRect()
    if (tableRect) {
      setGuide({
        top: tableRect.top,
        height: tableRect.height,
        boundaryX: rtl ? handleRect.left : handleRect.right,
      })
    }
    onResizeStart?.(header)
    api.getResizeHandler!()(event)
  }
  return (
    <span
      {...props}
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-orientation="vertical"
      data-resizing={resizing || undefined}
      className={cn(tableColumnResizeHandleClassName, className)}
      onDoubleClick={() => {
        if (onDoubleClickAutoSize) {
          onDoubleClickAutoSize(header)
        } else if (table) {
          autoSizeColumns(table as any, [api.column as any], autoSizeOptions)
        } else {
          api.column.resetSize?.()
        }
      }}
      onMouseDown={start}
      onMouseUp={() => onResizeEnd?.(header)}
      onTouchStart={start}
      onTouchEnd={() => onResizeEnd?.(header)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          onResizeEnd?.(header)
        }
      }}
    >
      {preview && guide && (
        <span
          data-slot="table-column-resize-preview"
          className={tableColumnResizePreviewClassName}
          style={{
            left:
              guide.boundaryX +
              (rtl ? -(preview.size - preview.start) : preview.size - preview.start),
            top: guide.top,
            height: guide.height,
          }}
          aria-hidden="true"
        >
          <span className={tableColumnResizePreviewLabelClassName}>{preview.size}px</span>
        </span>
      )}
    </span>
  )
}
