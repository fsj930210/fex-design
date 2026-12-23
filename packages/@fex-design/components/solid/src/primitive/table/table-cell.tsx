import { tableCellClassName, tableCellEllipsisClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { Show, splitProps, type JSX } from 'solid-js'
import { tableAlignClassName, type TableColumnAlign } from './helpers/table-align'

// 原生 `td` 的 `align` 是已废弃的 HTML 属性（left/center/right/justify/char），和这里的逻辑对齐
// 不是一个东西；按约定 omit 掉它，而不是把类型放宽成联合（同 `TableRoot` 处理原生 `border`）。
export interface TableCellProps extends Omit<JSX.TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
  /**
   * 内容超出列宽时省略为 `…`（需要 `table-fixed` 和确定的列宽，见 `TableColGroup`）。
   * 纯文本内容自动补 `title`，hover 给出完整值；传 `{ title: false }` 只截断，
   * 复杂内容的完整值自己用 Tooltip 之类的部件给。
   */
  ellipsis?: boolean | { title?: boolean } | undefined
  /** 水平对齐，等价于列上的 `meta.align`。整列对齐用 meta，单格特例才用这个。 */
  align?: TableColumnAlign | undefined
}

export function TableCell(props: TableCellProps) {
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
    <td
      {...rest}
      data-slot="table-cell"
      title={resolvedTitle()}
      class={cn(tableCellClassName, local.align && tableAlignClassName(local.align), local.class)}
    >
      {/* 截断放在内层块上，单元格本身保持 `overflow: visible`：pinned 单元格的边缘阴影是挂在
          `after` 上的出界带，`overflow: hidden` 会把它裁掉。 */}
      <Show when={truncated()} fallback={local.children}>
        <span class={tableCellEllipsisClassName}>{local.children}</span>
      </Show>
    </td>
  )
}

/** 只有纯文本能安全当 `title`；其它 JSX 可能带图标或交互，由调用方决定。 */
function textTitle(children: JSX.Element): string | undefined {
  if (typeof children === 'string') return children
  if (typeof children === 'number') return String(children)
  return undefined
}
