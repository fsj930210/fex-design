<script lang="ts">
  import { badgeRibbonRootClassName } from "@fex-design/components-styles/badge";
  import { cn } from "@fex-design/utils";
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    class?: string;
    children?: Snippet;
  }
  let { class: className, children, ...rest }: Props = $props();
</script>

<div
  {...rest}
  data-slot="badge-ribbon-root"
  class={cn(badgeRibbonRootClassName, className)}
>
  {@render children?.()}
</div>
