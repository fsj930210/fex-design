<script lang="ts">
  import { defaultTableFeatures, useTable, renderComponent, type ColumnDef } from "@fex-design/svelte/ui/table";
  import { Table } from "@fex-design/svelte/ui/table";
  import RowEditingCell from "./_row-editing-cell.svelte";
  import { ExampleFrame, people, type TablePerson } from "./_table-example-utils";


  let rows = $state<TablePerson[]>([...people]);
  let draft = $state<TablePerson | null>(null);

  function save() {
    if (!draft) return;
    const next = draft;
    rows = rows.map((item) => (item.id === next.id ? next : item));
    draft = null;
  }

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row, getValue }) =>
        renderComponent(RowEditingCell, {
          field: "name",
          rowId: row.id,
          value: getValue(),
          draft,
          onDraftChange: (next: TablePerson) => (draft = next),
          onSave: save,
          onCancel: () => (draft = null),
          onEdit: () => (draft = { ...row.original }),
        }),
    },
    {
      accessorKey: "department",
      header: "Department",
      cell: ({ row, getValue }) =>
        renderComponent(RowEditingCell, {
          field: "department",
          rowId: row.id,
          value: getValue(),
          draft,
          onDraftChange: (next: TablePerson) => (draft = next),
          onSave: save,
          onCancel: () => (draft = null),
          onEdit: () => (draft = { ...row.original }),
        }),
    },
    {
      accessorKey: "status",
      header: "Status",
      // 编辑态分段控件实测 172px + 左右内边距 24px，198 刚好放下又不浪费。
      size: 198,
      cell: ({ row, getValue }) =>
        renderComponent(RowEditingCell, {
          field: "status",
          rowId: row.id,
          value: getValue(),
          draft,
          onDraftChange: (next: TablePerson) => (draft = next),
          onSave: save,
          onCancel: () => (draft = null),
          onEdit: () => (draft = { ...row.original }),
        }),
    },
    {
      id: "actions",
      header: "Actions",
      // Save(51) + Cancel(64) + gap(4) + 左右内边距 24px = 143px。
      size: 145,
      cell: ({ row }) =>
        renderComponent(RowEditingCell, {
          field: "actions",
          rowId: row.id,
          value: undefined,
          draft,
          onDraftChange: (next: TablePerson) => (draft = next),
          onSave: save,
          onCancel: () => (draft = null),
          onEdit: () => (draft = { ...row.original }),
        }),
    },
  ];

  const table = useTable({
    get data() {
      return rows;
    },
    columns,
    getRowId: (row) => row.id,
    // 窄容器下 Actions 固定在右侧，编辑按钮始终可见；其余列横向滚动。
    initialState: { columnPinning: { start: [], end: ['actions'] } },
  });
</script>

<ExampleFrame>
  <Table {table} />
</ExampleFrame>
