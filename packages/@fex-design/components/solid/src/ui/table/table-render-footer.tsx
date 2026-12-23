import { cn } from '@fex-design/utils'
import { For, type JSX } from 'solid-js'
import { TableCell, TableFooter, TableRow } from '@fex-design/solid/primitive/table'
import type { TableClassNames, TableFooterConfig, TableStyles } from './table-types'
import { partClass } from './table-render-header'

export function isFooterConfig(value: JSX.Element | TableFooterConfig): value is TableFooterConfig {
  return typeof value === 'object' && value !== null && 'rows' in value
}

export interface TableFooterSectionProps {
  footer: JSX.Element | TableFooterConfig
  footerSticky?: boolean | undefined
  classNames?: TableClassNames | undefined
  styles?: TableStyles | undefined
}

/** 表尾：配置对象按行/单元格渲染，否则直接作为 `tfoot` 子节点；吸底开关与 Primitive 一致。 */
export function TableFooterSection(props: TableFooterSectionProps) {
  const content = () => {
    const footer = props.footer
    if (!isFooterConfig(footer)) return footer as JSX.Element
    return (
      <For each={footer.rows}>
        {(cells) => (
          <TableRow class={footer.className} style={footer.style}>
            <For each={cells}>
              {(cell) => (
                <TableCell
                  colSpan={cell.colSpan}
                  class={cn(
                    cell.align === 'end'
                      ? 'text-end font-semibold'
                      : cell.align === 'center'
                        ? 'text-center'
                        : undefined,
                    cell.className,
                  )}
                  style={cell.style}
                >
                  {cell.content}
                </TableCell>
              )}
            </For>
          </TableRow>
        )}
      </For>
    )
  }
  return (
    <TableFooter
      sticky={Boolean(props.footerSticky)}
      class={partClass('footer', undefined, props.classNames)}
      style={props.styles?.footer}
    >
      {content()}
    </TableFooter>
  )
}
