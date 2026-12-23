import {
  tableFooterClassName,
  tableFooterStickyClassName,
} from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import type { ComponentProps } from 'react'

export interface TableFooterProps extends ComponentProps<'tfoot'> {
  /**
   * 合计行吸底：滚动时表尾停在滚动区底部（antd `Summary.fixed` 的等价物）。
   * 需要滚动容器有确定高度，也就是 `TableRoot scroll.y` 或页面级的 `sticky`。
   */
  sticky?: boolean
}

export function TableFooter({ sticky = false, className, ...props }: TableFooterProps) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(tableFooterClassName, sticky && tableFooterStickyClassName, className)}
      {...props}
    />
  )
}
