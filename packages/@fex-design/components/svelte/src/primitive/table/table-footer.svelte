<script lang="ts">
  import {
    tableFooterClassName,
    tableFooterStickyClassName,
  } from "@fex-design/components-styles/table";
  import { cn } from "@fex-design/utils";
  import type { TableFooterProps } from "./table-elements.types";

  let {
    sticky = false,
    class: className,
    children,
    ...rest
  }: TableFooterProps = $props();
</script>

<tfoot
  {...rest}
  data-slot="table-footer"
  class={cn(
    tableFooterClassName,
    sticky && tableFooterStickyClassName,
    className,
  )}
>
  {@render children?.()}
</tfoot>
