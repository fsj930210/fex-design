<script lang="ts">
  import { readTableState } from "./helpers/table-reactivity";
  import { MenuItem } from "../menu";

  /** 移动列菜单只校验「新顺序仍包含全部叶列」，不涉及任何跨区/分组限制策略。 */
  function isFullColumnOrder(order: readonly string[], columns: readonly { id: string }[]) {
    return order.length === columns.length && columns.every((column) => order.includes(column.id));
  }

  function getColumnZone(column: any) {
    const pinned = column?.getIsPinned?.();
    return pinned === "start" || pinned === "end" ? pinned : "center";
  }

  let {
    column,
    table,
    offset = 1,
  }: { column?: any; table?: any; offset?: -1 | 1 } = $props();

  const key = $derived(offset === -1 ? "move-left" : "move-right");

  const state = $derived.by(() => {
    void table?.store?.get?.();
    const columns = (table?.getAllLeafColumns?.() ?? []) as any[];
    const configured =
      readTableState<string[]>(table, "columnOrder") ?? ([] as string[]);
    const order = [
      ...configured,
      ...columns
        .map((entry) => entry.id)
        .filter((id: string) => !configured.includes(id)),
    ];
    const index = order.indexOf(column?.id);
    const nextIndex = index + offset;
    const targetColumn = order[nextIndex]
      ? table?.getColumn?.(order[nextIndex])
      : undefined;
    const sameZone =
      Boolean(targetColumn) &&
      getColumnZone(column) === getColumnZone(targetColumn);
    let nextOrder = [...order];
    if (targetColumn) {
      nextOrder = [...order];
      const a = nextOrder[index];
      const b = nextOrder[nextIndex];
      if (a !== undefined && b !== undefined) {
        nextOrder[index] = b;
        nextOrder[nextIndex] = a;
      }
    }
    const disabled =
      !targetColumn ||
      !sameZone ||
      !isFullColumnOrder(nextOrder, columns);
    return { disabled, nextOrder };
  });

  function click() {
    if (state.disabled) return;
    (table as any)?.setColumnOrder?.(state.nextOrder);
  }
</script>

<MenuItem value={key} disabled={state.disabled} onclick={click}>
  {offset === -1 ? "Move left" : "Move right"}
</MenuItem>

