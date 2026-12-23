import {
  tableFooterClassName,
  tableFooterStickyClassName,
} from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { splitProps, type JSX } from 'solid-js'

export interface TableFooterProps extends JSX.HTMLAttributes<HTMLTableSectionElement> {
  /**
   * 合计行吸底：滚动时表尾停在滚动区底部（antd `Summary.fixed` 的等价物）。
   * 需要滚动容器有确定高度，也就是 `TableRoot scroll.y` 或页面级的 `sticky`。
   */
  sticky?: boolean
}

export function TableFooter(props: TableFooterProps) {
  const [local, rest] = splitProps(props, ['sticky', 'class', 'children'])
  return (
    <tfoot
      {...rest}
      data-slot="table-footer"
      class={cn(tableFooterClassName, (local.sticky ?? false) && tableFooterStickyClassName, local.class)}
    >
      {local.children}
    </tfoot>
  )
}
