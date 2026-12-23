<script lang="ts">
  import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/svelte/primitive/table'
  import { ExampleFrame, RenderTable, ticketData, type Ticket } from './_table-example-utils'

  // 声明列宽：`size` 属于 column sizing feature（封装已预绑），列宽也由它提供 `column.getSize()`。
  const columns: ColumnDef<typeof defaultTableFeatures, Ticket>[] = [
    // 省略需要确定的列宽：`table-fixed` 下宽度来自 `TableColGroup`，所以每列都声明 `size`。
    { accessorKey: 'id', header: 'Key', size: 90 },
    // 表头文字太长时同样省略（antd 的 `ellipsis` 只管单元格，这里表头也能开）。
    {
      accessorKey: 'title',
      header: 'Title (a long header is truncated as well)',
      size: 240,
      meta: { ellipsis: true },
    },
    { accessorKey: 'assignee', header: 'Assignee', size: 150 },
    { accessorKey: 'summary', header: 'Summary', size: 280, meta: { ellipsis: true } },
    // `{ title: false }`：只截断，不塞 `title`——完整值改由调用方用 Tooltip 之类的部件给。
    {
      accessorKey: 'tags',
      header: 'Tags (no title)',
      size: 110,
      meta: { ellipsis: { title: false } },
    },
  ]

  // 封装 useTable：features 全量预绑、manual* 默认 true（服务端默认），纯渲染场景一行配置。
  const table = useTable({ data: ticketData, columns, getRowId: (row) => row.id })
</script>

<div class="w-full min-w-0 space-y-4">
  <p class="text-xs text-muted-foreground">meta.ellipsis 让该列的单元格在超出列宽时截断为 …，并把完整文本放进 title（hover 可见）。裁剪边界来自固定列宽：table-fixed + TableColGroup，所以拖窄窗口时省略会跟着列宽走；在列定义上声明 meta.ellipsis 即可。Tags 列用的是 &#123; ellipsis: &#123; title: false &#125; &#125;：只截断不给 title（hover 无原生提示），完整值改由项目 Tooltip 之类的部件给；getTableColumnEllipsisTitle(column) 读同一个开关。</p>
  <ExampleFrame>
    <RenderTable {table} scroll={{ x: 880 }} />
  </ExampleFrame>
</div>
