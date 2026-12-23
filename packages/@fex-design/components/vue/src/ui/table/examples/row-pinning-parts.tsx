/// <reference types="vue/jsx" />
import { defineComponent, type PropType } from 'vue'
import { Button } from '@fex-design/vue/ui/button'
import { PinIcon } from '@fex-design/vue/icons/pin'
// @ts-ignore -- vue package.json 尚未导出 ./icons/pin-off；源文件存在，运行时由通配导出解析。
import { PinOffIcon } from '@fex-design/vue/icons/pin-off'
import { defaultTableFeatures, type ColumnDef } from '@fex-design/vue/ui/table'
import type { PinnedRowPerson } from './_table-example-utils'

type PinRow = {
  getIsPinned: () => false | 'top' | 'bottom'
  original: { name: string }
  pin: (position: false | 'top') => void
}

/** 行尾图钉按钮：用 JSX 组件表达，cell 只负责实例化。 */
const PinButton = defineComponent({
  name: 'RowPinButton',
  props: { row: { type: Object as PropType<PinRow>, required: true } },
  setup(props) {
    return () => {
      const pinned = props.row.getIsPinned()
      return (
        <Button
          variant="text"
          size="icon-sm"
          aria-label={pinned ? `Unpin ${props.row.original.name}` : `Pin ${props.row.original.name} to top`}
          data-pinned={pinned || undefined}
          class={pinned ? 'text-foreground' : 'text-muted-foreground'}
          onClick={() => props.row.pin(pinned ? false : 'top')}
        >
          {pinned ? <PinIcon class="size-4" /> : <PinOffIcon class="size-4" />}
        </Button>
      )
    }
  },
})

/** 行固定示例的列定义：图钉单元格用 JSX 组件表达。 */
export function createRowPinColumns(): ColumnDef<typeof defaultTableFeatures, PinnedRowPerson>[] {
  return [
    { accessorKey: 'name', header: 'Name', size: 180 },
    { accessorKey: 'department', header: 'Department', size: 160 },
    { accessorKey: 'role', header: 'Role', size: 175 },
    { accessorKey: 'location', header: 'Location', size: 150 },
    {
      accessorKey: 'progress',
      header: 'Progress',
      size: 115,
      cell: ({ getValue }: { getValue: () => number }) => `${getValue()}%`,
    },
    {
      id: 'pin',
      header: '',
      size: 64,
      cell: ({ row }: { row: PinRow }) => <PinButton row={row} />,
    },
  ] as unknown as ColumnDef<typeof defaultTableFeatures, PinnedRowPerson>[]
}
