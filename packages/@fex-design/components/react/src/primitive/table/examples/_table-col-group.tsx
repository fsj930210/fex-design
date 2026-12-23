/**
 * 表格的 colgroup：声明每一列的宽度。
 *
 * 原表和拖拽浮层必须用同一份声明：table-fixed 布局会把声明宽度摊到表格总宽上，
 * 两边输入不同（浮层少一个 colgroup、或列集合不同），列边界就算出来也不一样，
 * 浮层里的文字就会整列错位。
 */
import type { VirtualColumnWindow } from '@fex-design/core/table/use-table-options'

export function TableColGroup({
  columns,
  columnWindow,
}: {
  columns: readonly any[]
  columnWindow?: VirtualColumnWindow
}) {
  const virtualized = Boolean(columnWindow?.virtualized)
  const visible =
    virtualized && columnWindow ? columns.slice(columnWindow.start, columnWindow.end) : columns
  return (
    <colgroup>
      {virtualized && columnWindow && columnWindow.leadingWidth > 0 ? (
        <col aria-hidden="true" style={{ width: columnWindow.leadingWidth }} />
      ) : null}
      {visible.map((column: any) => {
        // 拖动过程中要读当前尺寸；columnDef.size 只是初始值，
        // 用它会让 onChange 模式的列宽在界面上纹丝不动。
        const size = column.getSize?.() ?? column.columnDef?.size
        return <col key={column.id} style={size ? { width: size } : undefined} />
      })}
      {virtualized && columnWindow && columnWindow.trailingWidth > 0 ? (
        <col aria-hidden="true" style={{ width: columnWindow.trailingWidth }} />
      ) : null}
    </colgroup>
  )
}
