<script lang="ts">
  import { listboxGroupLabelClassName } from "@fex-design/components-styles/listbox";
  import { cn } from "@fex-design/utils";
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { useListboxContext } from "./context";

  interface ListboxGroupLabelProps extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "children"
  > {
    children?: Snippet | undefined;
  }

  let {
    children,
    class: className,
    ...rest
  }: ListboxGroupLabelProps = $props();
  useListboxContext("ListboxGroupLabel");
</script>

<div
  {...rest}
  data-slot="listbox-group-label"
  class={cn(listboxGroupLabelClassName, className)}
>
  {@render children?.()}
</div>
