<script lang="ts">
  import {
    listboxRootClassName,
    type ListboxRootStyleProps,
  } from "@fex-design/components-styles/listbox";
  import { createListboxController } from "@fex-design/core/selection/create-listbox-controller";
  import type {
    ListboxChangeMeta,
    ListboxOrientation,
  } from "@fex-design/core/selection/listbox-types";
  import type { SelectionValue } from "@fex-design/core/selection/types";
  import { cn } from "@fex-design/utils";
  import { setContext, type Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { readableCoreStore } from "@fex-design/svelte/stores/core-store";
  import { listboxContextKey, type ListboxContextValue } from "./context";

  let {
    value,
    defaultValue,
    multiple = false,
    selectable,
    checkable = false,
    disabled = false,
    orientation = "vertical",
    variant,
    onChange,
    class: className,
    children,
    id,
    onkeydown,
    ...rest
  }: Omit<HTMLAttributes<HTMLDivElement>, "onchange" | "children"> & {
    value?: SelectionValue | readonly SelectionValue[] | undefined;
    defaultValue?: SelectionValue | readonly SelectionValue[] | undefined;
    multiple?: boolean | undefined;
    selectable?: boolean | undefined;
    checkable?: boolean | undefined;
    disabled?: boolean | undefined;
    orientation?: ListboxOrientation | undefined;
    variant?: ListboxRootStyleProps["variant"] | undefined;
    onChange?:
      | ((
          value: SelectionValue | SelectionValue[] | undefined,
          meta: ListboxChangeMeta,
        ) => void)
      | undefined;
    children?: Snippet | undefined;
  } = $props();

  // check 与 select 相互独立：selectable 开启选中交互，checkable 开启勾选交互，
  // 两者任一开启列表即进入可交互形态（role=listbox、键盘导航），都未开启时是纯展示列表。
  const selectableOn = $derived(selectable === true);
  const interactive = $derived(selectableOn || checkable);

  const controller = createListboxController({
    get value() {
      return value;
    },
    get defaultValue() {
      return defaultValue;
    },
    get multiple() {
      return multiple;
    },
    get selectable() {
      return selectable;
    },
    get checkable() {
      return checkable;
    },
    get disabled() {
      return disabled;
    },
    onChange(nextValue, meta) {
      onChange?.(nextValue, meta);
    },
  });

  let snapshot = $state.raw(controller.getSnapshot());
  const navSnapshot = readableCoreStore(controller.nav);
  const bulkSnapshot = readableCoreStore(controller.bulk);

  // getSnapshot 会读取 value/multiple 等响应式配置；配置变化不经过 store 通知，
  // 必须在响应式作用域里重拉，否则外部更新受控 props 后快照停留旧值。
  $effect.pre(() => {
    snapshot = controller.getSnapshot();
  });

  $effect(() => {
    return controller.subscribe(() => {
      snapshot = controller.getSnapshot();
    });
  });

  const uid = $props.id();
  const listId = $derived(id ?? `listbox-${uid}`);
  const activeId = $derived(
    interactive && $navSnapshot.enabled && $navSnapshot.activeValue !== undefined
      ? `${listId}-${$navSnapshot.activeValue}`
      : undefined,
  );

  setContext<ListboxContextValue>(listboxContextKey, {
    get orientation() {
      return orientation;
    },
    get disabled() {
      return disabled;
    },
    get selectable() {
      return selectableOn;
    },
    get checkable() {
      return checkable;
    },
    getSnapshot: () => snapshot,
    selectItem: controller.selectItem,
    nav: controller.nav,
    navSnapshot,
    bulk: controller.bulk,
    bulkSnapshot,
    get listId() {
      return listId;
    },
  });

  type DivKeydownEvent = KeyboardEvent & { currentTarget: EventTarget & HTMLDivElement };

  function handleKeydown(event: DivKeydownEvent) {
    onkeydown?.(event);
    if (event.defaultPrevented || !$navSnapshot.enabled) return;
    if (checkable && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "a") {
      event.preventDefault();
      controller.bulk.toggleAll();
      return;
    }
    const horizontal = orientation === "horizontal";
    switch (event.key) {
      case "ArrowDown":
        if (horizontal) return;
        event.preventDefault();
        controller.nav.moveActive(1);
        break;
      case "ArrowUp":
        if (horizontal) return;
        event.preventDefault();
        controller.nav.moveActive(-1);
        break;
      case "ArrowRight":
        if (!horizontal) return;
        event.preventDefault();
        controller.nav.moveActive(1);
        break;
      case "ArrowLeft":
        if (!horizontal) return;
        event.preventDefault();
        controller.nav.moveActive(-1);
        break;
      case "Home":
        event.preventDefault();
        controller.nav.moveActiveTo("first");
        break;
      case "End":
        event.preventDefault();
        controller.nav.moveActiveTo("last");
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        controller.nav.selectActive();
        break;
    }
  }
</script>

<div
  {...rest}
  {id}
  role={interactive ? "listbox" : "list"}
  tabindex={interactive ? ($navSnapshot.enabled ? 0 : (rest.tabindex as number | undefined)) : undefined}
  aria-activedescendant={activeId}
  aria-multiselectable={interactive && snapshot.multiple ? true : undefined}
  aria-orientation={interactive ? orientation : undefined}
  data-orientation={orientation}
  data-slot="listbox"
  data-checkable={checkable ? "true" : undefined}
  class={cn(listboxRootClassName({ variant }), className)}
  onkeydown={interactive ? handleKeydown : onkeydown}
>
  {@render children?.()}
</div>
