/**
 * 表格的 colgroup：声明每一列的宽度。
 *
 * 原表和拖拽浮层必须用同一份声明：table-fixed 布局会把声明宽度摊到表格总宽上，
 * 两边输入不同（浮层少一个 colgroup、或列集合不同），列边界就算出来也不一样，
 * 浮层里的文字就会整列错位。
 */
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
          // 拖动过程中要读当前尺寸；columnDef.size 只是初始值，
          // 用它会让 onChange 模式的列宽在界面上纹丝不动。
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
