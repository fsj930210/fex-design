<script lang="ts">
  import {
    PaginationContent,
    PaginationEllipsis,
    PaginationNavigationButton,
    PaginationPageButton,
    PaginationPageSizeSelect,
    PaginationQuickJumper,
    PaginationRoot,
  } from '@fex-design/svelte/primitive/pagination'
  import {
    defaultTableFeatures,
    renderComponent,
    useTable,
    type ColumnDef,
    type ColumnFiltersState,
    type ColumnPinningState,
    type ColumnVisibilityState,
    type OnChangeFn,
    type PaginationState,
    type RowSelectionState,
    type SortingState,
  } from '@fex-design/svelte/primitive/table'
  import {
    paginationJumperGroupClassName,
    paginationTotalClassName,
  } from '@fex-design/components-styles/pagination'
  import SortHeader from './_table-sort-header.svelte'
  import HeaderContextMenu from './_table-header-context-menu.svelte'
  import { ExampleFrame, remoteData, RenderTable, type TablePerson } from './_table-example-utils'

  /** TanStack 的 OnChangeFn 更新器可能是函数；本地等价实现，示例不依赖 tanstack 值导入。 */
  function functionalUpdate<T>(updater: T | ((old: T) => T), current: T): T {
    return typeof updater === 'function' ? (updater as (old: T) => T)(current) : updater
  }

  /** 合并前后状态里出现过的列 id —— 就是本次要发给后端的字段。 */
  function touchedColumns(before: readonly string[], after: readonly string[]): string[] {
    return [...new Set([...before, ...after])]
  }

  /**
   * 表头控件放在组件外：setState 会重渲染表格，内联 header 每次都是新组件类型，
   * 会让筛选面板这类带浮层的子树被卸载。
   */
  const sortableHeader = (label: string, withFilter = false) => ({ column }: { column: any }) =>
    renderComponent(SortHeader, { label, column, filter: withFilter })

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    {
      accessorKey: 'name',
      size: 200,
      header: sortableHeader('Name', true),
      meta: { filter: { type: 'input', queryKey: 'name' } },
      filterFn: 'includesString',
    },
    {
      accessorKey: 'department',
      size: 200,
      header: sortableHeader('Department'),
    },
    {
      accessorKey: 'status',
      size: 160,
      header: sortableHeader('Status'),
      meta: {
        filter: {
          type: 'radio-select',
          queryKey: 'status',
          options: ['active', 'paused', 'invited'].map((value) => ({ value, label: value })),
        },
      },
      filterFn: 'equalsString',
    },
  ]

  let sorting = $state<SortingState>([])
  let columnFilters = $state<ColumnFiltersState>([])
  let columnPinning = $state<ColumnPinningState>({ start: [], end: [] })
  let columnVisibility = $state<ColumnVisibilityState>({})
  let columnOrder = $state<string[]>(['__selection__', 'name', 'department', 'status'])
  let rowSelection = $state<RowSelectionState>({})
  let pagination = $state<PaginationState>({ pageIndex: 0, pageSize: 5 })
  let log = $state('等待交互：排序 / 筛选 / 右键菜单 / 勾选 / 翻页')

  /** 真实项目把 console.log 换成后端请求：列状态发给服务端，用返回的数据 setData。 */
  function reportServer(action: string, cols: readonly string[], state: unknown) {
    const line = `${action} → 字段 [${cols.join(', ') || '—'}]`
    console.log('[server]', line, state)
    log = line
  }

  const onSortingChange: OnChangeFn<SortingState> = (updater) => {
    const next = functionalUpdate(updater, sorting)
    reportServer(
      'sort',
      touchedColumns(
        sorting.map((s) => s.id),
        next.map((s) => s.id),
      ),
      next,
    )
    sorting = next
  }
  const onColumnFiltersChange: OnChangeFn<ColumnFiltersState> = (updater) => {
    const next = functionalUpdate(updater, columnFilters)
    reportServer(
      'filter',
      touchedColumns(
        columnFilters.map((f) => f.id),
        next.map((f) => f.id),
      ),
      next,
    )
    columnFilters = next
  }
  const onColumnPinningChange: OnChangeFn<ColumnPinningState> = (updater) => {
    const next = functionalUpdate(updater, columnPinning)
    const before = [...(columnPinning.start ?? []), ...(columnPinning.end ?? [])]
    const after = [...(next.start ?? []), ...(next.end ?? [])]
    reportServer('pin', touchedColumns(before, after), next)
    columnPinning = next
  }
  const onColumnVisibilityChange: OnChangeFn<ColumnVisibilityState> = (updater) => {
    const next = functionalUpdate(updater, columnVisibility)
    reportServer(
      'visibility',
      touchedColumns(Object.keys(columnVisibility), Object.keys(next)),
      next,
    )
    columnVisibility = next
  }
  const onColumnOrderChange: OnChangeFn<string[]> = (updater) => {
    const next = functionalUpdate(updater, columnOrder)
    reportServer('order', next, next)
    columnOrder = next
  }
  const onRowSelectionChange: OnChangeFn<RowSelectionState> = (updater) => {
    const next = functionalUpdate(updater, rowSelection)
    reportServer(
      'select',
      Object.keys(next).filter((id) => next[id]),
      next,
    )
    rowSelection = next
  }
  const onPaginationChange: OnChangeFn<PaginationState> = (updater) => {
    const next = functionalUpdate(updater, pagination)
    reportServer('paginate', [], next)
    pagination = next
  }

  const table = useTable({
    // 服务端模式：表格只拿当前页数据，total 仍是全量；切页时由服务端返回对应切片。
    get data() {
      return remoteData.slice(
        pagination.pageIndex * pagination.pageSize,
        (pagination.pageIndex + 1) * pagination.pageSize,
      )
    },
    columns,
    getRowId: (row) => row.id,
    // 服务端模式（封装默认 manual* = true）：全部受控切片与回调归进对应组，state 不再扁平传。
    // Svelte 下受控 state 用 getter 暴露，保证 $state 更新能同步进表实例。
    sorting: {
      get state() {
        return sorting
      },
      onSortingChange,
    },
    columnFilters: {
      get state() {
        return columnFilters
      },
      onColumnFiltersChange,
    },
    columnPinning: {
      get state() {
        return columnPinning
      },
      onColumnPinningChange,
    },
    columnVisibility: {
      get state() {
        return columnVisibility
      },
      onColumnVisibilityChange,
    },
    columnOrder: {
      get state() {
        return columnOrder
      },
      onColumnOrderChange,
    },
    // 选择列由工厂提供，关掉自动插入。
    rowSelection: {
      get state() {
        return rowSelection
      },
      onRowSelectionChange,
    },
    pagination: {
      get state() {
        return pagination
      },
      onPaginationChange,
    },
  })
</script>

{#snippet wrapHeader(header: any, headCell: any, index: number)}
  {#if header.column.columns?.length}
    {@render headCell(header, index, undefined)}
  {:else}
    <!-- 右键整块表头打开菜单，演示 pin / 显隐 / 左右移动也走各自的回调。 -->
    <HeaderContextMenu
      column={header.column}
      {table}
      items={['pin', 'move-left', 'move-right', 'visibility', 'autosize', 'autosize-all', 'reset-size']}
    >
      {#snippet children(extra)}
        {@render headCell(header, index, extra)}
      {/snippet}
    </HeaderContextMenu>
  {/if}
{/snippet}

<div class="w-full min-w-0 space-y-2">
  <ExampleFrame>
    <RenderTable {table} scroll={{ x: 720, y: 240 }} {wrapHeader} />
  </ExampleFrame>
  <PaginationRoot
    total={remoteData.length}
    page={pagination.pageIndex + 1}
    pageSize={pagination.pageSize}
    onchange={(value) => onPaginationChange({ pageIndex: value.page - 1, pageSize: value.pageSize })}
  >
    {#snippet children(snapshot)}
      <span data-slot="pagination-total" class={paginationTotalClassName}>
        {snapshot.labels.total(snapshot.total)}
      </span>
      <PaginationContent>
        <PaginationNavigationButton direction="prev" />
        {#each snapshot.pages as item (item.key)}
          {#if item.type === 'page'}
            <PaginationPageButton page={item.page} />
          {:else}
            <PaginationEllipsis />
          {/if}
        {/each}
        <PaginationNavigationButton direction="next" />
      </PaginationContent>
      <PaginationPageSizeSelect options={[5, 10, 20, 100]} />
      <div data-slot="pagination-jumper" class={paginationJumperGroupClassName}>
        <span>{snapshot.labels.jumpPrefix}</span>
        <PaginationQuickJumper />
        <span>{snapshot.labels.jumpSuffix}</span>
      </div>
    {/snippet}
  </PaginationRoot>
  <p class="text-xs text-muted-foreground">最近交互：{log}（打开控制台查看完整请求参数）</p>
  <p class="text-xs text-muted-foreground">
    所有交互都走受控 state + onXxxChange：回调里先算出发生变化的字段，console.log
    处替换为后端请求， 再用服务端返回的数据更新表格。示例仍用本地数据即时反馈，便于对照。
  </p>
</div>
