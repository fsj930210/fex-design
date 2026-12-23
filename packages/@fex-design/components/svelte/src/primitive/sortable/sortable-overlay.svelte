<script lang="ts">
  import { sortableOverlayClassName } from "@fex-design/components-styles/sortable";
  import type { SortableId } from "@fex-design/core/sortable/types";
  import { cn } from "@fex-design/utils";
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { getContext } from "svelte";
  import {
    sortableContextKey,
    styleToString,
    type SortableContextValue,
  } from "./sortable-context";

  interface SortableOverlayProps extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children"
  > {
    class?: string;
    /**
     * 挂载节点。默认就地渲染在 Root 内，与 item 共享 CSS 变量与主题；
     * 传了就挂到该节点（脱离当前层叠上下文）。
     */
    container?: HTMLElement;
    children?: Snippet<[{ activeId: SortableId; style: string }]>;
  }

  let {
    class: className,
    container,
    children,
    ...rest
  }: SortableOverlayProps = $props();
  const { sortable, snapshot } =
    getContext<SortableContextValue>(sortableContextKey);

  const activeId = $derived(snapshot().activeId);
  const coreStyle = $derived.by(() => {
    void snapshot().motionVersion;
    return styleToString(sortable.getOverlayStyle());
  });
  const mergedStyle = $derived.by(() => {
    const userStyle = rest.style;
    if (!userStyle) return coreStyle;
    const user =
      typeof userStyle === "string" ? userStyle : styleToString(userStyle);
    return `${user};${coreStyle}`;
  });

  function portal(node: HTMLElement, target: HTMLElement | undefined) {
    // 没给挂载节点就留在原位：浮层必须和 item 处在同一条 CSS 继承链上，
    // 搬到 body 会丢掉 Root 上设置的 CSS 变量与主题。
    if (!target) {
      return {
        update() {},
        destroy() {},
      };
    }

    target.appendChild(node);

    return {
      update(next: HTMLElement | undefined) {
        if (next && node.parentNode !== next) next.appendChild(node);
      },
      destroy() {
        node.remove();
      },
    };
  }
</script>

{#if activeId}
  <div
    use:portal={container}
    {...rest}
    data-slot="sortable-overlay"
    data-sortable-overlay
    class={cn(sortableOverlayClassName, className)}
    style={mergedStyle}
  >
    {@render children?.({ activeId, style: mergedStyle })}
  </div>
{/if}
