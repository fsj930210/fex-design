import { useState } from 'react'
import { Radio, RadioGroup } from '@fex-design/react/ui/radio'
import { Table, getTableLeafColumns, defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/react/ui/table'
import { ExampleFrame, people, type TablePerson } from './_table-example-utils'

type ResizeMode = 'onChange' | 'onEnd'

export default function Example() {
  const [resizeMode, setResizeMode] = useState<ResizeMode>('onChange')
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: 'Name', size: 220, minSize: 140 },
    { accessorKey: 'department', header: 'Department', size: 180 },
    { accessorKey: 'status', header: 'Status', enableResizing: false },
    { accessorKey: 'progress', header: 'Progress', size: 140 },
  ]
  // 读数与渲染共享同一个实例：Table 用外部 table prop，不再自建。
  const table = useTable({
    data: people,
    columns,
    getRowId: (row) => row.id,
    columnResizing: { columnResizeMode: resizeMode },
  })
  const leafColumns = getTableLeafColumns(table as any)
  const sizes = leafColumns
    .map((column: any) => `${column.id} ${Math.round(column.getSize())}px`)
    .join(' · ')

  return (
    <div className="w-full min-w-0 space-y-3">
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <span className="text-muted-foreground">提交时机</span>
        <RadioGroup
          value={resizeMode}
          onChange={(value) => setResizeMode(value as ResizeMode)}
          orientation="horizontal"
        >
          <label className="inline-flex items-center gap-1">
            <Radio value="onChange" />
            拖动中（onChange）
          </label>
          <label className="inline-flex items-center gap-1">
            <Radio value="onEnd" />
            松手后（onEnd）
          </label>
        </RadioGroup>
        {resizeMode === 'onEnd' && (
          <span className="text-muted-foreground">拖动时显示预览宽度，松手后提交</span>
        )}
        <span className="text-muted-foreground">Status 列已禁用调整</span>
      </div>
      <p className="m-0 text-xs text-muted-foreground">{sizes}</p>
      <ExampleFrame>
        <Table table={table} />
      </ExampleFrame>
    </div>
  )
}
