<script lang="ts">
  import {
    getTableRowNumber,
    type TableRowNumberScope,
  } from "@fex-design/core/table/row-number-column";

  interface Props {
    row: any;
    scope: TableRowNumberScope;
  }

  let { row, scope }: Props = $props();

  const label = $derived.by(() => {
    const table = row?.table;
    void table?.store?.get?.();
    const pagination = table?.atoms?.pagination?.get?.();
    // `getDisplayIndex()` 在行不在分页前的展示模型里时返回 -1（例如行被固定），退回原始下标。
    const displayIndex = row.getDisplayIndex();
    return getTableRowNumber(
      displayIndex < 0 ? row.index : displayIndex,
      pagination ? { scope, pagination } : { scope },
    );
  });
</script>

<span class="tabular-nums text-muted-foreground">{label}</span>
