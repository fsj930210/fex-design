<script lang="ts">
  import { tableBodyClassName } from "@fex-design/components-styles/table";
  import { cn } from "@fex-design/utils";
  import type { TableBodyProps } from "./table-elements.types";

  let {
    class: className,
    ref = $bindable(null),
    children,
    ...rest
  }: TableBodyProps = $props();
</script>

<tbody
  {...rest}
  bind:this={ref}
  data-slot="table-body"
  class={cn(tableBodyClassName, className)}
>
  {@render children?.()}
</tbody>
