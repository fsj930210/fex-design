import { tableRowClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { splitProps, type JSX } from 'solid-js'

export type TableRowProps = JSX.HTMLAttributes<HTMLTableRowElement>

export function TableRow(props: TableRowProps) {
  const [local, rest] = splitProps(props, ['class', 'children'])
  return (
    <tr {...rest} data-slot="table-row" class={cn(tableRowClassName, local.class)}>
      {local.children}
    </tr>
  )
}
