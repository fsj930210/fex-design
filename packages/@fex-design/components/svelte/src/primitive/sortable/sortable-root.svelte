<script lang="ts">
  import { sortableClassName } from "@fex-design/components-styles/sortable";
  import type {
    SortableActivation,
    SortableAxis,
    SortableDragCancelEvent,
    SortableDragEndEvent,
    SortableDragMoveEvent,
    SortableDragOverEvent,
    SortableDragStartEvent,
    SortableDropContext,
    SortableDropEvent,
    SortableControllerSnapshot,
    SortableId,
    SortableItems,
    SortableMotionOptions,
  } from "@fex-design/core/sortable/types";
  import { cn } from "@fex-design/utils";
  import type { Snippet } from "svelte";
  import { onDestroy, setContext } from "svelte";
  import {
    createSortableAction,
    type SortableActionOptions,
  } from "./sortable-action";
  import {
    sortableContextKey,
    type SortableContextValue,
  } from "./sortable-context";

  interface SortableRootProps<TItems extends SortableItems = SortableItems> {
    items: TItems;
    axis?: SortableAxis;
    activation?: SortableActivation[];
    disabled?: boolean | SortableId[];
    animation?: SortableMotionOptions;
    canDrop?: (context: SortableDropContext<TItems>) => boolean;
    containerId?: string;
    class?: string;
    style?: string;
    children?: Snippet<[{ items: TItems }]>;
    onChange?: (items: TItems) => void;
    onDragStart?: (event: SortableDragStartEvent<TItems>) => void;
    onDragMove?: (event: SortableDragMoveEvent<TItems>) => void;
    onDragOver?: (event: SortableDragOverEvent<TItems>) => void;
    onDrop?: (event: SortableDropEvent<TItems>) => void;
    onDragEnd?: (event: SortableDragEndEvent<TItems>) => void;
    onDragCancel?: (event: SortableDragCancelEvent<TItems>) => void;
  }

  let {
    items,
    axis,
    activation,
    disabled,
    animation,
    canDrop,
    containerId = "default",
    class: className,
    style,
    children,
    onChange,
    onDragStart,
    onDragMove,
    onDragOver,
    onDrop,
    onDragEnd,
    onDragCancel,
  }: SortableRootProps = $props();

  function createOptions(): SortableActionOptions<SortableItems> {
    return {
      items,
      ...(axis === undefined ? {} : { axis }),
      ...(activation === undefined ? {} : { activation }),
      ...(disabled === undefined ? {} : { disabled }),
      ...(animation === undefined ? {} : { animation }),
      ...(canDrop === undefined ? {} : { canDrop }),
      onChange: (next) => onChange?.(next),
      onDragStart: (event) => onDragStart?.(event),
      onDragMove: (event) => onDragMove?.(event),
      onDragOver: (event) => onDragOver?.(event),
      onDrop: (event) => onDrop?.(event),
      onDragEnd: (event) => onDragEnd?.(event),
      onDragCancel: (event) => onDragCancel?.(event),
      onSnapshot: (next) => (snapshot = next),
    };
  }

  // svelte-ignore state_referenced_locally -- 初始 options 只用来建稳定的 action，后续由 action update 同步。
  const sortable = createSortableAction(createOptions());
  // 显式标注类型，避免 snapshot 与 options 互相推导形成循环。
  let snapshot = $state<SortableControllerSnapshot>(sortable.getSnapshot());

  function container(node: HTMLElement, options = createOptions()) {
    const registration = sortable.container(node, containerId);
    sortable.updateOptions(options);

    return {
      update(nextOptions: ReturnType<typeof createOptions>) {
        sortable.updateOptions(nextOptions);
      },
      destroy() {
        registration.destroy();
      },
    };
  }

  setContext<SortableContextValue>(sortableContextKey, {
    sortable,
    snapshot: () => snapshot,
  });

  onDestroy(() => sortable.destroy());

  const previewItems = $derived.by(() => {
    void snapshot.motionVersion;
    return sortable.getPreviewItems();
  });
</script>

<div
  use:container={createOptions()}
  class={cn(sortableClassName, className)}
  {style}
  data-slot="sortable"
  data-sortable-container={containerId}
  data-sortable-activation={activation && !activation.includes("item")
    ? "handle"
    : "item"}
>
  {@render children?.({ items: previewItems as SortableItems })}
</div>
