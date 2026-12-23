<script lang="ts">
  import {
    defaultTableFeatures,
    renderComponent,
    useTable,
    type ColumnDef,
    type TableColumnMenuAction,
  } from '@fex-design/svelte/primitive/table'
  import ColumnMenuHeader from './_column-menu-header.svelte'
  import CopyAction from './_table-menu-copy-action.svelte'
  import PinAction from './_table-menu-pin-action.svelte'
  import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

  /**
   * 自定义菜单项 = 一条策略。新增功能只加这一条，内容组件分发逻辑零改动。
   * 这里注册一条 "复制列名" 策略，并用 strategies 覆盖内置的 pin 项。
   */
  let lastAction = $state('点击表头的按钮打开菜单')
  const copyColumnName: TableColumnMenuAction = {
    key: 'copy-name',
    render: CopyAction as any,
    props: { onSelect: (column: any) => (lastAction = `已复制列名：${column.id}`) },
  }
  const pinFirst: TableColumnMenuAction = {
    key: 'pin',
    render: PinAction as any,
    props: { onSelect: (column: any) => (lastAction = `已固定「${column.id}」到左侧`) },
  }
  const strategies = { 'copy-name': copyColumnName, pin: pinFirst }
  const MENU_ITEMS = ['pin', 'copy-name', 'visibility'] as const

  // 菜单挂进列自身的 header 渲染函数：th 内是合法的 div，列宽按 colgroup 均分。
  // 用 wrapHeader 把 th 包进 div 会让浏览器把 div 提升出表格，表头竖排、列宽坍缩。
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    {
      accessorKey: 'name',
      header: ({ column, table }) =>
        renderComponent(ColumnMenuHeader, { label: 'Name', column, table, items: MENU_ITEMS, strategies }),
    },
    {
      accessorKey: 'department',
      header: ({ column, table }) =>
        renderComponent(ColumnMenuHeader, { label: 'Department', column, table, items: MENU_ITEMS, strategies }),
    },
    {
      accessorKey: 'status',
      header: ({ column, table }) =>
        renderComponent(ColumnMenuHeader, { label: 'Status', column, table, items: MENU_ITEMS, strategies }),
    },
  ]
  // 封装 useTable：features 全量预绑、manual* 默认 true（服务端默认），纯渲染场景一行配置。
  const table = useTable({ data: people, columns, getRowId: (row) => row.id })
</script>

<div class="space-y-2">
  <p class="text-xs text-muted-foreground">{lastAction}</p>
  <ExampleFrame>
    <RenderTable table={table as any} />
  </ExampleFrame>
  <p class="text-xs text-muted-foreground">面板内容与触发方式解耦：TableColumnMenu（点击）和 TableColumnContextMenu（右键）共用 TableColumnMenuContent 与同一份策略注册表；自定义项只需注册一条 &#123; key, render &#125;，覆盖内置项传同 key 的 strategies 即可。</p>
</div>
