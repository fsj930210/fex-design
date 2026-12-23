<script lang="ts">
  import { badgeRootClassName } from "@fex-design/components-styles/badge";
  import { cn } from "@fex-design/utils";
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  interface Props extends Omit<HTMLAttributes<HTMLSpanElement>, "class"> {
    class?: string;
    children?: Snippet;
  }
  let { class: className, children, ...rest }: Props = $props();
</script>

<span
  {...rest}
  data-slot="badge-root"
  class={cn(badgeRootClassName, className)}
>
  {@render children?.()}
</span>
