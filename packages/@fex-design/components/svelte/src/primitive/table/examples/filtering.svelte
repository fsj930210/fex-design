<script lang="ts">
  import {
    useTable,
    defaultTableFeatures,
    renderComponent,
    type ColumnDef,
  } from '@fex-design/svelte/primitive/table'
  import FilterHeader from './_table-filter-header.svelte'
  import FilterPopup from './_table-filter-popup.svelte'
  import {
    ExampleFrame,
    filterData,
    filterDepartments,
    filterStatuses,
    RenderTable,
    type TablePerson,
  } from './_table-example-utils'

  /**
   * Columns live outside the component on purpose: `setFilterValue` re-renders the table, and a header
   * renderer defined inline would be a brand new component type every render. React would then remount
   * the header subtree - popover included - so the panel closed itself right after every pick.
   */
  const filterHeader = (label: string) => ({ column }: { column: any }) =>
    renderComponent(FilterHeader, { label, column })

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    {
      accessorKey: 'name',
      size: 200,
      header: filterHeader('Name'),
      // Text input: the filter value is a string, matched with `includesString`.
      meta: { filter: { type: 'input', queryKey: 'name' } },
      filterFn: 'includesString',
    },
    {
      accessorKey: 'department',
      size: 200,
      header: filterHeader('Department'),
      // Radio select: one value at a time, matched with `equalsString`.
      meta: {
        filter: {
          type: 'radio-select',
          queryKey: 'department',
          options: filterDepartments.map((value) => ({ value, label: value })),
        },
      },
      filterFn: 'equalsString',
    },
    {
      accessorKey: 'status',
      size: 200,
      header: filterHeader('Status'),
      // Checkbox select: the filter value is an array, matched with `arrIncludes` (one of them).
      meta: {
        filter: {
          type: 'checkbox-select',
          queryKey: 'status',
          options: filterStatuses.map((value) => ({ value, label: value })),
        },
      },
      filterFn: 'arrIncludes',
    },
    {
      accessorKey: 'progress',
      size: 200,
      header: filterHeader('Progress'),
      // Custom control: the filter value is a number, matched with `greaterThanOrEqualTo`.
      meta: {
        filter: {
          type: 'custom',
          queryKey: 'progress',
          popup: FilterPopup as any,
        },
      },
      filterFn: 'greaterThanOrEqualTo',
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ]

  const table = useTable({
    data: filterData,
    columns,
    getRowId: (row) => row.id,
    // 列筛选本地计算：关掉封装默认的 manualFiltering。
    columnFilters: { manualFiltering: false },
  })
</script>

<ExampleFrame>
  <RenderTable {table} scroll={{ x: 800 }} empty="No data" />
</ExampleFrame>
