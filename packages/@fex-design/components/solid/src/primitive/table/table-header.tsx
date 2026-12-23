import { tableHeaderClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { splitProps, type JSX } from 'solid-js'

export type TableHeaderProps = JSX.HTMLAttributes<HTMLTableSectionElement>

export function TableHeader(props: TableHeaderProps) {
  const [local, rest] = splitProps(props, ['class', 'children'])
  return (
    <thead {...rest} data-slot="table-header" class={cn(tableHeaderClassName, local.class)}>
      {local.children}
    </thead>
  )
}
