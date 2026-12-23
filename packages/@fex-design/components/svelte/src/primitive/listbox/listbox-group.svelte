<script lang="ts">
  import { listboxGroupClassName } from "@fex-design/components-styles/listbox";
  import { cn } from "@fex-design/utils";
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { useListboxContext } from "./context";

  interface ListboxGroupProps extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "children"
  > {
    children?: Snippet | undefined;
  }

  let { children, class: className, ...rest }: ListboxGroupProps = $props();
  const context = useListboxContext("ListboxGroup");
</script>

<div
  {...rest}
  role="group"
  data-slot="listbox-group"
  data-orientation={context.orientation}
  class={cn(listboxGroupClassName, className)}
>
  {@render children?.()}
</div>
