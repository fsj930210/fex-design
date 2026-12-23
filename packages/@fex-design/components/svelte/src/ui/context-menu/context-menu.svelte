<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import type { ContextMenuOptions } from "@fex-design/core/overlay/context-menu/types";
  import ContextMenuRoot from "@fex-design/svelte/primitive/context-menu/context-menu-root.svelte";
  import ContextMenuTrigger from "@fex-design/svelte/primitive/context-menu/context-menu-trigger.svelte";
  import ContextMenuContent from "@fex-design/svelte/primitive/context-menu/context-menu-content.svelte";
  import PopoverPortal from "@fex-design/svelte/primitive/popover/popover-portal.svelte";
  import MenuItems from "@fex-design/svelte/ui/menu/menu-items.svelte";
  import type { MenuItemData, MenuClassNames, MenuStyles } from "@fex-design/svelte/ui/menu";
  type ContextMenuClassNames = MenuClassNames & { content?: string };
  type ContextMenuStyles = MenuStyles & { content?: HTMLAttributes<HTMLDivElement>['style'] };
  let { items, payload, dir, class: className, classNames, styles, children: content, open, defaultOpen, popoverProps, menuProps, closeOnSelect }: { items: readonly MenuItemData[]; payload?: unknown; dir?: 'ltr' | 'rtl'; class?: string; classNames?: ContextMenuClassNames; styles?: ContextMenuStyles; children?: Snippet<[]>; open?: ContextMenuOptions<unknown>['open']; defaultOpen?: ContextMenuOptions<unknown>['defaultOpen']; popoverProps?: ContextMenuOptions<unknown>['popoverProps']; menuProps?: ContextMenuOptions<unknown>['menuProps']; closeOnSelect?: ContextMenuOptions<unknown>['closeOnSelect'] } = $props();
</script>
<ContextMenuRoot {open} {defaultOpen} {popoverProps} {menuProps} {closeOnSelect}>
  <ContextMenuTrigger {payload}>{#snippet children(binding)}<button use:binding.action {...binding.props} dir={dir} class={className}>{@render content?.()}</button>{/snippet}</ContextMenuTrigger>
  <PopoverPortal><ContextMenuContent class={classNames?.content} style={styles?.content}><MenuItems {items} {classNames} {styles} /></ContextMenuContent></PopoverPortal>
</ContextMenuRoot>
