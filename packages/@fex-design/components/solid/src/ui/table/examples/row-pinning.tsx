import { ExampleFrame, rowPinData, type PinnedRowPerson } from './_table-example-utils'
import { Table, defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/solid/ui/table'
import { Button } from '@fex-design/solid/ui/button'
import { Show, type JSX } from 'solid-js'

// 与 @fex-design/solid/icons/pin|pin-off 同一图形；这两个图标的包导出尚未开放，
// 先在示例内联一份，导出补齐后可直接换回 `@fex-design/solid/icons/pin` 等导入。
function PinIcon(props: JSX.SvgSVGAttributes<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      {...props}
    >
      <path d="M12 17v5" />
      <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
    </svg>
  )
}

function PinOffIcon(props: JSX.SvgSVGAttributes<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      {...props}
    >
      <path d="M12 17v5" />
      <path d="M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89" />
      <path d="m2 2 20 20" />
      <path d="M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11" />
    </svg>
  )
}

const columns = [
  { accessorKey: 'name', header: 'Name', size: 180 },
  { accessorKey: 'department', header: 'Department', size: 160 },
  { accessorKey: 'role', header: 'Role', size: 175 },
  { accessorKey: 'location', header: 'Location', size: 150 },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 115,
    cell: ({ getValue }: { getValue: <TValue = unknown>() => TValue }) =>
      `${getValue<number>()}%`,
  },
  {
    id: 'pin',
    header: '',
    size: 64,
    cell: ({ row }: { row: any }) => {
      const pinned = row.getIsPinned()
      return (
        <Button
          {...({
            variant: 'text',
            size: 'icon-sm',
            'aria-label': pinned ? `Unpin ${row.original.name}` : `Pin ${row.original.name} to top`,
            'data-pinned': pinned || undefined,
          } as any)}
          class={pinned ? 'text-foreground' : 'text-muted-foreground'}
          onClick={() => row.pin(pinned ? false : 'top')}
        >
          <Show when={pinned} fallback={<PinOffIcon class="size-4" />}>
            <PinIcon class="size-4" />
          </Show>
        </Button>
      )
    },
  },
] as unknown as ColumnDef<typeof defaultTableFeatures, PinnedRowPerson>[]

export function RowPinningExample() {
  const table = useTable<typeof defaultTableFeatures, PinnedRowPerson>({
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
      <Table table={table} scroll={{ x: 844, y: 280 }} />
      <p class="mt-2 text-xs text-muted-foreground">
        r-02 与 r-11 被抽出滚动区，固定在表头下方（按 pin 顺序堆叠），r-14
        固定在底部；中间行照常滚动。点行尾的图钉可以把任意行固定到顶部或取消。
      </p>
    </ExampleFrame>
  )
}
