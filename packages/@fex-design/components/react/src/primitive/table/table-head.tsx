import { tableHeadClassName, tableHeadEllipsisClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import type { ComponentProps, ReactNode } from 'react'
import { tableAlignClassName, type TableColumnAlign } from './helpers/table-align'

// 原生 `th` 的 `align` 是废弃的 HTML 属性，按约定 omit 掉，不把类型放宽成联合。
export interface TableHeadProps extends Omit<ComponentProps<'th'>, 'align'> {
  /**
   * 表头文字超出列宽时省略。截断放在内层 `span` 上，而不是给 `th` 加 `overflow: hidden`——
   * 后者会把 pinned 列的边缘阴影带一起裁掉。
   */
  ellipsis?: boolean | { title?: boolean }
  /** 水平对齐，等价于列上的 `meta.align`；分组表头默认继承单元格的 `text-start`。 */
  align?: TableColumnAlign
}

export function TableHead({
  ellipsis = false,
  align,
  className,
  title,
  children,
  ...props
}: TableHeadProps) {
  const truncated = Boolean(ellipsis)
  const withTitle =
    typeof ellipsis === 'object' && ellipsis !== null ? ellipsis.title !== false : true
  return (
    <th
      data-slot="table-head"
      title={title ?? (truncated && withTitle ? textTitle(children) : undefined)}
      className={cn(tableHeadClassName, tableAlignClassName(align), className)}
      {...props}
    >
      {truncated ? <span className={tableHeadEllipsisClassName}>{children}</span> : children}
    </th>
  )
}

function textTitle(children: ReactNode): string | undefined {
  if (typeof children === 'string') return children
  if (typeof children === 'number') return String(children)
  return undefined
}
