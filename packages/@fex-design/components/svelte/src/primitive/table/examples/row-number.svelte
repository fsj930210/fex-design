<script lang="ts">
  import {
    defaultTableFeatures,
    renderComponent,
    useTable,
    type ColumnDef,
    type PaginationState,
  } from '@fex-design/svelte/primitive/table'
  import {
    PaginationContent,
    PaginationEllipsis,
    PaginationNavigationButton,
    PaginationPageButton,
    PaginationPageSizeSelect,
    PaginationQuickJumper,
    PaginationRoot,
  } from '@fex-design/svelte/primitive/pagination'
  import { Radio, RadioGroup } from '@fex-design/svelte/primitive/radio'
  import {
    paginationJumperGroupClassName,
    paginationTotalClassName,
  } from '@fex-design/components-styles/pagination'
  import { createRowNumberColumn } from '@fex-design/svelte/primitive/table'
  import StatusCell from './_table-status-cell.svelte'
  import { ExampleFrame, RenderTable, rowNumberData, type TablePerson } from './_table-example-utils'

  let scope = $state<'page' | 'all'>('page')
  let pagination = $state<PaginationState>({ pageIndex: 0, pageSize: 5 })

  const columns = $derived<ColumnDef<typeof defaultTableFeatures, TablePerson>[]>([
    // 序号列：默认当页从 1 重新数，`scope: 'all'` 跨页连续。
    createRowNumberColumn<typeof defaultTableFeatures, TablePerson>({ scope }),
    { accessorKey: 'name', header: 'Name', size: 190 },
    { accessorKey: 'department', header: 'Department', size: 150 },
    {
      accessorKey: 'status',
      header: 'Status',
      size: 110,
      cell: ({ getValue }) => renderComponent(StatusCell, { value: getValue<string>() }),
    },
  ])
  const table = useTable({
    data: rowNumberData,
    get columns() {
      return columns
    },
    getRowId: (row) => row.id,
    // 序号列由工厂提供（scope 切换），本例不传 rowNumber 组，避免自动插入第二列；客户端本地分页。
    pagination: {
      manualPagination: false,
      get state() {
        return pagination
      },
      onPaginationChange: (updater) => {
        pagination = typeof updater === 'function' ? updater(pagination) : updater
      },
    },
  })
</script>

<div class="w-full min-w-0 space-y-3">
  <RadioGroup
    orientation="horizontal"
    class="w-fit gap-3"
    value={scope}
    onChange={(value) => (scope = value as 'page' | 'all')}
  >
    <label class="inline-flex items-center gap-2 text-sm">
      <Radio value="page" />
      当页序号
    </label>
    <label class="inline-flex items-center gap-2 text-sm">
      <Radio value="all" />
      全量序号
    </label>
  </RadioGroup>
  <ExampleFrame>
    <RenderTable {table} scroll={{ x: 560 }} />
  </ExampleFrame>
  <PaginationRoot
    total={rowNumberData.length}
    page={pagination.pageIndex + 1}
    pageSize={pagination.pageSize}
    onchange={(value) => (pagination = { pageIndex: value.page - 1, pageSize: value.pageSize })}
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
      <PaginationPageSizeSelect options={[5, 10, 20]} />
      <div data-slot="pagination-jumper" class={paginationJumperGroupClassName}>
        <span>{snapshot.labels.jumpPrefix}</span>
        <PaginationQuickJumper />
        <span>{snapshot.labels.jumpSuffix}</span>
      </div>
    {/snippet}
  </PaginationRoot>
  <p class="text-xs text-muted-foreground">createRowNumberColumn 默认表头「序号」、当页从 1 重新数；scope: 'all' 跨页连续。排序、筛选后都按当前显示顺序重排，编号不跟原始数据下标走。</p>
</div>
