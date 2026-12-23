<script lang="ts">
  import { MenuItem } from "@fex-design/svelte/ui/menu";

  let {
    value,
    label,
    column,
    onSelect,
  }: {
    value: string;
    label: string;
    column?: any;
    onSelect?: (column: any) => void;
  } = $props();
</script>

<MenuItem {value} onclick={() => onSelect?.(column)}>{label}</MenuItem>
