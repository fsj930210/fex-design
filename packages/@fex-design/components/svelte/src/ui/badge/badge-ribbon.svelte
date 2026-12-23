<script lang="ts">
  import PrimitiveBadgeRibbon from "@fex-design/svelte/primitive/badge/badge-ribbon.svelte";
  import PrimitiveBadgeRibbonContainer from "@fex-design/svelte/primitive/badge/badge-ribbon-container.svelte";
  import PrimitiveBadgeRibbonContent from "@fex-design/svelte/primitive/badge/badge-ribbon-content.svelte";
  import type { BadgeRibbonOptions } from "@fex-design/core";
  import type { Snippet } from "svelte";

  let {
    text,
    color,
    placement,
    class: className,
    children,
  }: BadgeRibbonOptions & {
    text?: string | Snippet;
    class?: string;
    children?: Snippet;
  } = $props();
</script>

<PrimitiveBadgeRibbonContainer class={className}>
  <PrimitiveBadgeRibbonContent>{@render children?.()}</PrimitiveBadgeRibbonContent>
  <PrimitiveBadgeRibbon
    {...color !== undefined ? { color } : {}}
    {...placement !== undefined ? { placement } : {}}
    >{#if typeof text === "function"}{@render text()}{:else}{text}{/if}</PrimitiveBadgeRibbon
  >
</PrimitiveBadgeRibbonContainer>
