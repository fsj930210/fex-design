/** RenderTable 的 props 契约（从 table-render.tsx 拆出以保持单文件行数上限）。 */
import type { Table } from '@tanstack/table-core'
import type { JSX } from 'solid-js'
import type {
  TableRootHandle,
  TableRootProps,
  TableScrollOptions,
} from '@fex-design/solid/primitive/table'
import type {
  TableCellAttrs,
  TableClassNames,
  TableFooterConfig,
  TableHeadAttrs,
  TableStyles,
  TableVirtualOptions,
} from './table-types'
import type { TableHeaderContextMenu } from './table-render-header'

export interface RenderTableProps {
  table: Table<any, any>
  scroll?: TableScrollOptions | undefined
  loading?: TableRootProps['loading']
  empty?: JSX.Element
  border?: boolean | undefined
  striped?: boolean | undefined
  density?: TableRootProps['density']
  sticky?: TableRootProps['sticky']
  hoverable?: boolean | undefined
  onScroll?: TableRootProps['onScroll']
  ref?: (handle: TableRootHandle) => void
  caption?: JSX.Element
  footer?: JSX.Element | TableFooterConfig | undefined
  footerSticky?: boolean | undefined
  virtual?: boolean | TableVirtualOptions | undefined
  onRow?: ((row: any, index: number) => JSX.HTMLAttributes<HTMLTableRowElement> | undefined) | undefined
  onHeaderRow?:
    | ((
        headerGroup: any,
        index: number,
      ) => JSX.HTMLAttributes<HTMLTableRowElement> | undefined)
    | undefined
  onCell?: ((cell: any) => TableCellAttrs | undefined) | undefined
  onHeaderCell?: ((header: any) => TableHeadAttrs | undefined) | undefined
  contextMenu?: TableHeaderContextMenu | undefined
  classNames?: TableClassNames | undefined
  styles?: TableStyles | undefined
}
