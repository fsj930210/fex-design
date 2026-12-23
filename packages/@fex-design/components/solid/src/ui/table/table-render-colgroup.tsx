/** 列宽定义：TanStack 列宽优先写进 `col`，省略列（ellipsis）+ `table-fixed` 依赖它。 */
import type { VirtualColumnWindow } from '@fex-design/core/table/use-table-options'
import { For, Show } from 'solid-js'

export function TableColGroup(props: {
  columns: readonly any[]
  columnWindow?: VirtualColumnWindow
}) {
  const virtualized = () => Boolean(props.columnWindow?.virtualized)
  const visible = () => {
    const window = props.columnWindow
    return virtualized() && window ? props.columns.slice(window.start, window.end) : props.columns
  }
  const width = (value: number | string | undefined) =>
    value === undefined ? undefined : typeof value === 'number' ? `${value}px` : value
  return (
    <colgroup>
      <Show when={virtualized() && (props.columnWindow?.leadingWidth ?? 0) > 0}>
        <col style={{ width: width(props.columnWindow?.leadingWidth) }} />
      </Show>
      <For each={visible()}>
        {(column) => {
          const size = column.getSize?.() ?? column.columnDef?.size
          return <col style={{ width: width(size) }} />
        }}
      </For>
      <Show when={virtualized() && (props.columnWindow?.trailingWidth ?? 0) > 0}>
        <col style={{ width: width(props.columnWindow?.trailingWidth) }} />
      </Show>
    </colgroup>
  )
}
