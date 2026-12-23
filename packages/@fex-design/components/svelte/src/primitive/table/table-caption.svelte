<script lang="ts">
  import { tableCaptionClassName } from "@fex-design/components-styles/table";
  import { cn } from "@fex-design/utils";
  import type { TableCaptionProps } from "./table-elements.types";

  let {
    class: className,
    children,
    ...rest
  }: TableCaptionProps = $props();
</script>

<caption
  {...rest}
  data-slot="table-caption"
  class={cn(tableCaptionClassName, className)}
>
  {@render children?.()}
</caption>
