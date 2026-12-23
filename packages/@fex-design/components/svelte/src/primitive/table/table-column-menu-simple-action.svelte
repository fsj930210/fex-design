<script lang="ts">
  import {
    autoSizeAllColumns,
    autoSizeColumns,
  } from "@fex-design/core/table/column-auto-size";
  import type { TableColumnMenuActionContext } from "./table-column-menu-actions";
  import { MenuItem } from "../menu";

  type Props = Partial<TableColumnMenuActionContext<any, any>> & {
    kind: "autosize" | "autosize-all" | "reset-size" | "reset-columns";
  };

  let {
    kind,
    column,
    table,
    onAutosizeColumn,
    onAutosizeAll,
    autoSizeOptions,
  }: Props = $props();

  const api = $derived.by(() => {
    const currentTable = table as any;
    void currentTable?.store?.get?.();
    if (kind === "autosize") {
      return {
        disabled: !column?.getCanResize?.(),
        label: "Autosize this column",
      };
    }
    if (kind === "autosize-all") {
      return {
        disabled: !(currentTable?.getAllLeafColumns?.() ?? []).some((entry: any) =>
          entry.getCanResize?.(),
        ),
        label: "Autosize all columns",
      };
    }
    if (kind === "reset-size") {
      return {
        disabled: !column?.getCanResize?.(),
        label: "Reset size",
      };
    }
    return { disabled: false, label: "Reset columns" };
  });

  function run() {
    if (kind === "autosize") {
      if (onAutosizeColumn) return onAutosizeColumn(column as any, table as any);
      return autoSizeColumns(table as any, [column] as any[], autoSizeOptions);
    }
    if (kind === "autosize-all") {
      if (onAutosizeAll) return onAutosizeAll(table as any);
      return autoSizeAllColumns(table as any, autoSizeOptions);
    }
    if (kind === "reset-size") return column?.resetSize?.();
    return (table as any)?.resetColumnOrder?.();
  }
</script>

<MenuItem value={kind} disabled={api.disabled} onclick={run}>
  {api.label}
</MenuItem>
