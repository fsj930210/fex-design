<script lang="ts">
  import { listboxItemLabelClassName } from "@fex-design/components-styles/listbox";
  import { cn } from "@fex-design/utils";
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { useListboxContext } from "./context";

  interface ListboxItemLabelProps extends Omit<
    HTMLAttributes<HTMLSpanElement>,
    "children"
  > {
    children?: Snippet | undefined;
  }

  let {
    children,
    class: className,
    ...rest
  }: ListboxItemLabelProps = $props();
  useListboxContext("ListboxItemLabel");
</script>

<span
  {...rest}
  data-slot="listbox-item-label"
  class={cn(listboxItemLabelClassName, className)}
>
  {@render children?.()}
</span>
