<script lang="ts">
  import { tableRowClassName } from "@fex-design/components-styles/table";
  import { cn } from "@fex-design/utils";
  import type { TableRowProps } from "./table-elements.types";

  let {
    class: className,
    children,
    ...rest
  }: TableRowProps = $props();
</script>

<tr {...rest} data-slot="table-row" class={cn(tableRowClassName, className)}>
  {@render children?.()}
</tr>
