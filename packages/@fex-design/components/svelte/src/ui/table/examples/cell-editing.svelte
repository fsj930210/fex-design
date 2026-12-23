<script lang="ts">
  import { defaultTableFeatures, useTable, renderComponent, type ColumnDef } from "@fex-design/svelte/ui/table";
  import { Table } from "@fex-design/svelte/ui/table";
  import EditCell from "./_cell-editor.svelte";
  import { ExampleFrame, people, type TablePerson } from "./_table-example-utils";


  type EditableField = "name" | "status" | "progress";
  type EditorValue = TablePerson[EditableField];

  const headerLabels: Record<EditableField, string> = {
    name: "Name",
    status: "Status",
    progress: "Progress",
  };

  let rows = $state<TablePerson[]>([...people]);
  let editing = $state<{ id: string; field: EditableField } | null>(null);

  function commit(id: string, field: EditableField, value: EditorValue) {
    rows = rows.map((row) =>
      row.id === id
        ? { ...row, [field]: field === "progress" ? Number(value) || 0 : value }
        : row,
    );
    editing = null;
  }

  // 每一列挂一个编辑器；换字段只是换这里的映射（编辑器按 field 在组件内分发）。
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = (
    ["name", "status", "progress"] as const
  ).map((field) => ({
    accessorKey: field,
    header: headerLabels[field],
    cell: ({ row, getValue }) => {
      const value = getValue() as EditorValue;
      return renderComponent(EditCell, {
        field,
        value,
        editing: editing?.id === row.id && editing.field === field,
        onStart: () => {
          editing = { id: row.id, field };
        },
        commit: (next: EditorValue) => commit(row.id, field, next),
        cancel: () => {
          editing = null;
        },
      });
    },
  }));

  const table = useTable({
    get data() {
      return rows;
    },
    columns,
    getRowId: (row) => row.id,
  });
</script>

<ExampleFrame>
  <Table {table} />
</ExampleFrame>
