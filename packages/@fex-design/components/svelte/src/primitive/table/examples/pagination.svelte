<script lang="ts">
  import {
    useTable,
    defaultTableFeatures,
    renderComponent,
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
  import {
    paginationJumperGroupClassName,
    paginationTotalClassName,
  } from '@fex-design/components-styles/pagination'
  import StatusCell from './_table-status-cell.svelte'
  import TabularPercentCell from './_table-tabular-percent-cell.svelte'
  import { ExampleFrame, paginationData, RenderTable, type TablePerson } from './_table-example-utils'

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: 'Name', size: 200 },
    { accessorKey: 'department', header: 'Department', size: 150 },
    {
      accessorKey: 'status',
      header: 'Status',
      size: 110,
      cell: ({ getValue }) => renderComponent(StatusCell, { value: getValue<string>() }),
    },
    {
      accessorKey: 'progress',
      header: 'Progress',
      size: 90,
      cell: ({ getValue }) => renderComponent(TabularPercentCell, { value: getValue<number>() }),
    },
  ]

  // One state object drives both the table and the pagination bar, so the two can never disagree
  // about which page is showing. `pageIndex` is 0-based (TanStack), `page` is 1-based (pagination).
  let pagination = $state<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const table = useTable({
    data: paginationData,
    columns,
    getRowId: (row) => row.id,
    // 客户端本地分页：关掉封装默认的 manualPagination。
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
  const total = paginationData.length
</script>

<div class="w-full min-w-0 space-y-3">
  <ExampleFrame>
    <RenderTable {table} scroll={{ x: 560 }} />
  </ExampleFrame>
  <!-- `total` is the pre-pagination row count; the pages array is TanStack's own count. -->
  <PaginationRoot
    {total}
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
</div>
