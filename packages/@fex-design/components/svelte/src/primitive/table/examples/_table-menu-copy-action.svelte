<script lang="ts">
  import { MenuItem } from '@fex-design/svelte/primitive/menu'

  let {
    column,
    onSelect,
  }: {
    column: any
    onSelect?: (column: any) => void
  } = $props()
</script>

<MenuItem value="copy-name" onclick={() => onSelect?.(column)}>Copy column name</MenuItem>
