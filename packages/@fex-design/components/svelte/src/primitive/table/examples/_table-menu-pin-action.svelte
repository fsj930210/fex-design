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

<MenuItem
  value="pin-first"
  onclick={() => {
    column.pin('start')
    onSelect?.(column)
  }}
>
  Pin to start (自定义覆盖)
</MenuItem>
