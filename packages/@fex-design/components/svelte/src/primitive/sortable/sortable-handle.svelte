<script lang="ts">
  import { sortableHandleClassName } from "@fex-design/components-styles/sortable";
  import type {
    ButtonColor,
    ButtonVariant,
  } from "@fex-design/core/button/types";
  import type { ButtonProps } from "@fex-design/svelte/primitive/button";
  import { Button } from "@fex-design/svelte/primitive/button";
  import { cn } from "@fex-design/utils";
  import type { Snippet } from "svelte";

  interface SortableHandleProps extends Omit<
    ButtonProps,
    "variant" | "color" | "class" | "children"
  > {
    variant?: ButtonVariant;
    color?: ButtonColor;
    class?: string;
    children?: Snippet;
  }

  let {
    class: className,
    variant = "text",
    color,
    type = "button",
    children,
    ...rest
  }: SortableHandleProps = $props();
</script>

<Button
  {...rest}
  {variant}
  {...color === undefined ? {} : { color }}
  {type}
  data-slot="sortable-handle"
  data-sortable-handle=""
  class={cn(sortableHandleClassName, className)}
>
  {@render children?.()}
</Button>
