/** 渲染管线的取值、属性拆分与测量细节；算法与 React `ui/table/table-render-helpers.ts` 一致。 */
import { effect, signal, TemplateRef, type Signal } from '@angular/core'
import type { NativeAttributes } from '@fex-design/angular/directives/native-attributes'
import type { NativeStyle } from '@fex-design/angular/signals/merge-style'
import { mergeStyle } from '@fex-design/angular/signals/merge-style'
import {
  tablePinnedBottomRowEdgeClassName,
  tablePinnedRowClassName,
  tablePinnedTopRowEdgeClassName,
} from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import type {
  TableAttrs,
  TableClassNames,
  TableFooterCell,
  TableFooterConfig,
  TableSemanticPart,
  TableStyles,
} from './table-types'

/** 只有纯文本能安全当 `title`；数字转字符串，其它（模板、图标）交给调用方。 */
export function textOf(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  return undefined
}

/** 省略列 hover 的完整文本：单元格取当前值，表头取字符串 header。 */
export const cellTitle = (cell: any): string | undefined => textOf(cell.getValue?.())
export const headerTitle = (header: any): string | undefined =>
  textOf(header.column?.columnDef?.header)

export function partClass(
  part: TableSemanticPart,
  base: string | undefined,
  classNames?: TableClassNames,
): string {
  return cn(base, classNames?.[part])
}

export function contentTemplate(value: unknown): TemplateRef<unknown> | undefined {
  return value instanceof TemplateRef ? (value as TemplateRef<unknown>) : undefined
}

export function contentText(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  return undefined
}

export function isFooterConfig(value: unknown): value is TableFooterConfig {
  return (
    typeof value === 'object' &&
    value !== null &&
    !(value instanceof TemplateRef) &&
    'rows' in value
  )
}

export function footerCellClass(cell: TableFooterCell): string {
  return cn(
    cell.align === 'end'
      ? 'text-end font-semibold'
      : cell.align === 'center'
        ? 'text-center'
        : undefined,
    cell.className,
  )
}

export function getTableColumnWidth(column: any): string | null {
  const size = column.getSize?.() ?? column.columnDef?.size
  if (typeof size === 'number') return `${size}px`
  return typeof size === 'string' && size ? size : null
}

export function getPinnedRowClass(
  index: number,
  rowsLength: number,
  pin: 'top' | 'bottom' | undefined,
  extraClass: string | undefined,
  classNames: TableClassNames | undefined,
): string {
  const edge = pin
    ? pin === 'top'
      ? index === rowsLength - 1
        ? tablePinnedTopRowEdgeClassName
        : undefined
      : index === 0
        ? tablePinnedBottomRowEdgeClassName
        : undefined
    : undefined
  return cn(pin ? cn(tablePinnedRowClassName, edge) : undefined, classNames?.row, extraClass)
}

export function getPinnedRowStyle(
  index: number,
  rowsLength: number,
  pin: 'top' | 'bottom' | undefined,
  extraStyle: NativeStyle | undefined,
  styles: TableStyles | undefined,
  topOffsets: readonly number[],
  bottomOffsets: readonly number[],
): string {
  const pinStyle: Record<string, string> = {}
  if (pin === 'top') {
    pinStyle['top'] = `calc(var(--table-header-height, 0px) + ${topOffsets[index] ?? 0}px)`
  } else if (pin === 'bottom') {
    pinStyle['bottom'] = `${bottomOffsets[rowsLength - 1 - index] ?? 0}px`
  }
  return mergeStyle(
    Object.keys(pinStyle).length > 0 ? pinStyle : undefined,
    styles?.row,
    extraStyle,
  )
}

const BASE_RESERVED = ['class', 'className', 'style'] as const

export interface ResolvedTableAttrs {
  class: string | undefined
  style: NativeStyle | undefined
  native: NativeAttributes | undefined
}

function stripAttrs(
  attrs: TableAttrs | undefined,
  reserved: readonly string[],
): ResolvedTableAttrs {
  if (!attrs) return { class: undefined, style: undefined, native: undefined }
  const skip = new Set<string>([...BASE_RESERVED, ...reserved])
  const native: Record<string, unknown> = {}
  let hasNative = false
  for (const [key, value] of Object.entries(attrs)) {
    if (skip.has(key) || value === undefined) continue
    native[key] = value
    hasNative = true
  }
  const className = attrs['className']
  return {
    class: attrs.class ?? (typeof className === 'string' ? className : undefined),
    style: attrs.style,
    // 运行时值已按 NativeAttributes 的取值约定过滤；这里是框架边界的最小断言。
    native: hasNative ? (native as unknown as NativeAttributes) : undefined,
  }
}

/** 单元格 / 表头：合并 class/style，跨度与 title 由渲染管线显式绑定。 */
export function resolveCellAttrs(attrs: TableAttrs | undefined): ResolvedTableAttrs {
  return stripAttrs(attrs, ['colSpan', 'colspan', 'rowSpan', 'rowspan', 'hidden', 'title'])
}

/** 行：data-state / data-pinned 由表格状态覆盖，其余属性原样透传。 */
export function resolveRowAttrs(attrs: TableAttrs | undefined): ResolvedTableAttrs {
  return stripAttrs(attrs, ['data-state', 'data-pinned'])
}

/**
 * Sticky offsets for the pinned rows, in px. The first pinned row sits against the sticky header,
 * and every following row is pushed down by the measured height of the rows above it. Heights are
 * floored so two rows can overlap by a fraction of a pixel rather than leaving a hairline gap.
 */
export function usePinnedRowOffsets(
  band: Signal<HTMLTableSectionElement | null>,
  count: () => number,
): Signal<number[]> {
  const offsets = signal<number[]>([])
  effect((onCleanup) => {
    const element = band()
    if (!element || count() === 0) {
      offsets.set([])
      return
    }
    const measure = () => {
      let offset = 0
      const next = Array.from(element.rows).map((row) => {
        const current = Math.floor(offset)
        offset += row.getBoundingClientRect().height
        return current
      })
      offsets.set(next)
    }
    measure()
    const observer = new ResizeObserver(measure)
    for (const row of Array.from(element.rows)) observer.observe(row)
    onCleanup(() => observer.disconnect())
  })
  return offsets.asReadonly()
}
