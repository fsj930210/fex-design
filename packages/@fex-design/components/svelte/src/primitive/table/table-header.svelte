<script lang="ts">
  import { tableHeaderClassName } from "@fex-design/components-styles/table";
  import { cn } from "@fex-design/utils";
  import type { TableHeaderProps } from "./table-elements.types";

  let {
    class: className,
    children,
    ...rest
  }: TableHeaderProps = $props();
</script>

<thead {...rest} data-slot="table-header" class={cn(tableHeaderClassName, className)}>
  {@render children?.()}
</thead>
