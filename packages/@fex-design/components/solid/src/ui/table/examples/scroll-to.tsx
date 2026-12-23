import { ExampleFrame, scrollToData, type ScrollToRow } from './_table-example-utils'
import {
  Table,
  defaultTableFeatures,
  useTable,
  type ColumnDef,
  type TableHandle,
} from '@fex-design/solid/ui/table'
import { Button } from '@fex-design/solid/ui/button'
import { createSignal } from 'solid-js'

// 声明列宽：`size` 属于 column sizing feature（封装已预绑），列宽也由它提供 `column.getSize()`。
const columns: ColumnDef<typeof defaultTableFeatures, ScrollToRow>[] = [
  { accessorKey: 'name', header: 'Name', size: 230 },
  { accessorKey: 'department', header: 'Department', size: 190 },
  { accessorKey: 'role', header: 'Role', size: 210 },
  { accessorKey: 'email', header: 'Email', size: 300 },
  { accessorKey: 'location', header: 'Location', size: 190 },
  { accessorKey: 'status', header: 'Status', size: 150 },
  { accessorKey: 'started', header: 'Started', size: 180 },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 150,
    meta: { align: 'end' },
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

// 列宽合计 1600：比文档正文宽，横向才有真实的可滚区间——`scrollTo` 只能滚到内容边界，
// 内容不比容器宽时 `scrollLeft` 永远是 0，按钮看起来就像"没反应"。
const CONTENT_WIDTH = 1600
// 行高由 density 决定，这里固定 40px（md），用来把「第 N 行」换算成 scrollTop。
const ROW_HEIGHT = 40

export function ScrollToExample() {
  const table = useTable<typeof defaultTableFeatures, ScrollToRow>({ data: scrollToData, columns, getRowId: (row) => row.id })
  const [position, setPosition] = createSignal({ top: 0, left: 0 })
  // 组件的 ref 回调拿到 TableHandle 命令式方法，不接触内部滚动视口。
  let tableHandle: TableHandle | undefined
  const scrollToRow = (index: number) =>
    tableHandle?.scrollTo({ top: index * ROW_HEIGHT, behavior: 'smooth' })
  // 滚到边界用有限大数 Number.MAX_SAFE_INTEGER，浏览器会 clamp；别用 Infinity，Chromium 会当成 0。
  const scrollToEdge = (edge: 'top' | 'bottom' | 'start' | 'end') => {
    const targets = {
      top: { top: 0 },
      bottom: { top: Number.MAX_SAFE_INTEGER },
      start: { left: 0 },
      end: { left: Number.MAX_SAFE_INTEGER },
    }
    tableHandle?.scrollTo({ ...targets[edge], behavior: 'smooth' })
  }
  return (
    <div class="w-full min-w-0 space-y-3">
      <div class="flex flex-wrap items-center gap-2">
        <Button variant="outlined" onClick={() => scrollToEdge('top')}>
          回到顶部
        </Button>
        <Button variant="outlined" onClick={() => scrollToRow(20)}>
          滚到第 20 行
        </Button>
        <Button variant="outlined" onClick={() => scrollToEdge('bottom')}>
          滚到底部
        </Button>
        <Button variant="outlined" onClick={() => scrollToEdge('start')}>
          滚到最左列
        </Button>
        <Button variant="outlined" onClick={() => scrollToEdge('end')}>
          滚到最右列
        </Button>
        <span class="text-xs text-muted-foreground">
          scrollTop {Math.round(position().top)} / scrollLeft {Math.round(position().left)}
        </span>
      </div>
      <ExampleFrame>
        <Table
          ref={(handle: TableHandle) => {
            tableHandle = handle
          }}
          table={table}
          scroll={{ x: CONTENT_WIDTH, y: 240 }}
          onScroll={(next) => setPosition({ top: next.top, left: next.left })}
        />
      </ExampleFrame>
      <p class="text-xs text-muted-foreground">按钮在表格外面：表格根节点的 ref 暴露 scrollTo() 就能翻页回顶、定位某行，不必把控件塞进表头，也不接触内部视口；滚到边界传 Number.MAX_SAFE_INTEGER 即可，浏览器会 clamp；Infinity 在 Chromium 会被当成 0。滚动位置从 onScroll 读。虚拟化时行位置用虚拟表体的 ref.scrollToIndex。</p>
    </div>
  )
}
