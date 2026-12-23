<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { VirtualColumnWindow } from '@fex-design/core/table/use-table-options'
  import {
    createTableColumnVirtual,
    type UseTableColumnVirtualOptions,
  } from './helpers/table-column-virtual.svelte'

  interface Props extends UseTableColumnVirtualOptions {
    /** 必须放在 `TableRoot` 子树内：列窗口依赖它发布的滚动视口。 */
    children: Snippet<[VirtualColumnWindow]>
  }

  let { widths, overscan, pinnedIndices, enabled = true, children }: Props = $props()
  const getWindow = createTableColumnVirtual(() => ({ widths, overscan, pinnedIndices, enabled }))
  const columnWindow = $derived(getWindow())
</script>

{@render children(columnWindow)}
