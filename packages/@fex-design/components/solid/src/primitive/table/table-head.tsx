import { tableHeadClassName, tableHeadEllipsisClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { Show, splitProps, type JSX } from 'solid-js'
import { tableAlignClassName, type TableColumnAlign } from './helpers/table-align'

// 原生 `th` 的 `align` 是废弃的 HTML 属性，按约定 omit 掉，不把类型放宽成联合。
export interface TableHeadProps extends Omit<JSX.ThHTMLAttributes<HTMLTableCellElement>, 'align'> {
  /**
   * 表头文字超出列宽时省略。截断放在内层 `span` 上，而不是给 `th` 加 `overflow: hidden`——
   * 后者会把 pinned 列的边缘阴影带一起裁掉。
   */
  ellipsis?: boolean | { title?: boolean } | undefined
  /** 水平对齐，等价于列上的 `meta.align`；分组表头默认继承单元格的 `text-start`。 */
  align?: TableColumnAlign | undefined
}

export function TableHead(props: TableHeadProps) {
  const [local, rest] = splitProps(props, ['ellipsis', 'align', 'class', 'title', 'children'])
  const truncated = () => Boolean(local.ellipsis ?? false)
  const withTitle = () => {
    const ellipsis = local.ellipsis
    return typeof ellipsis === 'object' && ellipsis !== null ? ellipsis.title !== false : true
  }
  const resolvedTitle = () => {
    if (local.title !== undefined) return local.title
    return truncated() && withTitle() ? textTitle(local.children) : undefined
  }
  return (
    <th
      {...rest}
      data-slot="table-head"
      title={resolvedTitle()}
      class={cn(tableHeadClassName, tableAlignClassName(local.align), local.class)}
    >
      <Show
        when={truncated()}
        fallback={local.children}
      >
        <span class={tableHeadEllipsisClassName}>{local.children}</span>
      </Show>
    </th>
  )
}

function textTitle(children: JSX.Element): string | undefined {
  if (typeof children === 'string') return children
  if (typeof children === 'number') return String(children)
  return undefined
}
