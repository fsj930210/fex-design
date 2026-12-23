import { tableCaptionClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { splitProps, type JSX } from 'solid-js'

export type TableCaptionProps = JSX.HTMLAttributes<HTMLTableCaptionElement>

export function TableCaption(props: TableCaptionProps) {
  const [local, rest] = splitProps(props, ['class', 'children'])
  return (
    <caption {...rest} data-slot="table-caption" class={cn(tableCaptionClassName, local.class)}>
      {local.children}
    </caption>
  )
}
