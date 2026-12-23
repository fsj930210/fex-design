import { ExampleFrame, RenderTable, rowPinData, type PinnedRowPerson } from './_table-example-utils'
import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/react/primitive/table'
import { PinIcon } from '@fex-design/react/icons/pin'
import { PinOffIcon } from '@fex-design/react/icons/pin-off'
import { Button } from '@fex-design/react/primitive/button'

const columns: ColumnDef<typeof defaultTableFeatures, PinnedRowPerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 180 },
  { accessorKey: 'department', header: 'Department', size: 160 },
  { accessorKey: 'role', header: 'Role', size: 175 },
  { accessorKey: 'location', header: 'Location', size: 150 },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 115,
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
  {
    id: 'pin',
    header: '',
    size: 64,
    cell: ({ row }) => {
      const pinned = row.getIsPinned()
      return (
        <Button
          variant="text"
          aria-label={pinned ? `Unpin ${row.original.name}` : `Pin ${row.original.name} to top`}
          data-pinned={pinned || undefined}
          className={`size-7 ${pinned ? 'text-foreground' : 'text-muted-foreground'}`}
          onClick={() => row.pin(pinned ? false : 'top')}
        >
          {pinned ? <PinIcon className="size-4" /> : <PinOffIcon className="size-4" />}
        </Button>
      )
    },
  },
]

export function RowPinningExample() {
  const table = useTable({
    data: rowPinData,
    columns,
    getRowId: (row) => row.id,
    initialState: {
      // 两行固定到顶部会按 pin 顺序堆叠，底部固定从下往上排。
      rowPinning: { top: ['r-02', 'r-11'], bottom: ['r-14'] },
    },
  })
  return (
    <ExampleFrame>
      <RenderTable table={table} scroll={{ x: 844, y: 280 }} />
      <p className="mt-2 text-xs text-muted-foreground">
        r-02 与 r-11 被抽出滚动区，固定在表头下方（按 pin 顺序堆叠），r-14
        固定在底部；中间行照常滚动。点行尾的图钉可以把任意行固定到顶部或取消。
      </p>
    </ExampleFrame>
  )
}
