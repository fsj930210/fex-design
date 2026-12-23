/// <reference types="vue/jsx" />
import { computed, defineComponent, type PropType } from 'vue'
import { cn } from '@fex-design/utils'
import {
  Table,
  defaultTableFeatures,
  useSortable,
  useTable,
  type ColumnDef,
} from '@fex-design/vue/ui/table'
import type { TablePerson } from './_table-example-utils'
import { createElementRefFactory } from './_table-element-ref'

type Board = Record<string, TablePerson[]>
type Sortable = ReturnType<typeof useSortable<Record<string, string[]>>>

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
]

/** 看板单列：表格 + 行拖拽属性，用 JSX 表达渲染结构。 */
export const BoardTable = defineComponent({
  name: 'BoardTable',
  props: {
    tableId: { type: String, required: true },
    title: { type: String, required: true },
    rows: { type: Array as PropType<TablePerson[]>, required: true },
    sortable: { type: Object as PropType<Sortable>, required: true },
  },
  setup(props) {
    const table = useTable({
      data: computed(() => props.rows),
      columns,
      getRowId: (row: TablePerson) => row.id,
    })
    const elementRef = createElementRefFactory()
    const containerProps = props.sortable.getContainerProps(props.tableId) as Record<string, any>
    return () => {
      const { class: _class, ...rest } = containerProps
      return (
        <section
          {...rest}
          class={cn('min-w-0 flex-1 rounded-lg border p-3', containerProps.className as string)}
        >
          <strong class="mb-2 block text-sm">{props.title}</strong>
          <Table
            table={table as any}
            onRow={(row: any) => {
              const id = String(row.id)
              const rowProps = props.sortable.getItemProps(id, props.tableId) as Record<string, any>
              return {
                ...rowProps,
                ref: elementRef(`row:${id}`, (element) => {
                  ;(rowProps.ref as ((el: unknown) => void) | undefined)?.(element)
                  return () => (rowProps.ref as ((el: unknown) => void) | undefined)?.(null)
                }),
                // 行本身不挂 motion style：<td> 已带同一份 FLIP 位移/透明度，避免 tr + td 嵌套 transform 翻倍。
                class: cn('cursor-grab touch-none'),
              }
            }}
            onCell={(cell: any) => {
              const id = String(cell.row.id)
              return {
                ref: elementRef(`cell:${cell.id}`, (element) =>
                  props.sortable.registerMotionTarget(id, element),
                ),
                style: props.sortable.getMotionStyle(id),
              }
            }}
          />
        </section>
      )
    }
  },
})
