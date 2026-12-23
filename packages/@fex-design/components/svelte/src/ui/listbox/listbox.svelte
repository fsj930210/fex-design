<script lang="ts" generics="TItem extends Record<string, unknown>">
  import type { Snippet } from "svelte";
  import type {
    ListboxFieldNames,
    ListboxGroupInput,
  } from "@fex-design/core/selection/normalize-options";
  import type { SelectionValue } from "@fex-design/core/selection/types";
  import type { ListboxChangeMeta, ListboxOrientation, ListboxVirtualOptions } from "@fex-design/core/selection/listbox-types";
  import { cn } from "@fex-design/utils";
  import { ListboxRoot } from "@fex-design/svelte/primitive/listbox";
  import ListboxBody from "./listbox-body.svelte";
  import type {
    ListboxClassNames,
    ListboxOptionState,
    ListboxStyles,
  } from "./types";

  interface Props {
    /** 选项数据，必填。支持嵌套 options 分组或平铺 group 字段。 */
    options: readonly (TItem | ListboxGroupInput<TItem>)[];
    /** 字段映射，默认 value:'value'、label:'label'。 */
    fieldNames?: ListboxFieldNames<TItem> | undefined;
    value?: SelectionValue | SelectionValue[] | undefined;
    defaultValue?: SelectionValue | SelectionValue[] | undefined;
    multiple?: boolean | undefined;
    /** 是否可选中（"选中"交互：点击/键盘选中）；与 checkable 相互独立、互不隐含。默认 false。 */
    selectable?: boolean | undefined;
    /** 勾选模式（"勾选"交互：checkbox 切换、隐含多选，内置全选行）；独立于 selectable，无需同时传 selectable。默认 false。 */
    checkable?: boolean | undefined;
    /** checkable 时是否渲染内置全选行；默认 true。 */
    showSelectAll?: boolean | undefined;
    disabled?: boolean | undefined;
    orientation?: ListboxOrientation | undefined;
    variant?: "default" | "card" | undefined;
    /** 虚拟滚动配置，itemHeight 为每行固定高度，overscan 为视窗外预渲染行数。 */
    virtual?: ListboxVirtualOptions | undefined;
    onChange?: (
      value: SelectionValue | SelectionValue[] | undefined,
      meta: ListboxChangeMeta,
    ) => void | undefined;
    classNames?: ListboxClassNames | undefined;
    styles?: ListboxStyles | undefined;
    /** false 时不渲染标记部件；自定义标记内容用 indicator snippet。 */
    indicator?: boolean | undefined;
    label?: Snippet<[{ item: TItem; state: ListboxOptionState }]> | undefined;
    indicatorSnippet?: Snippet<[{ item: TItem; state: ListboxOptionState }]> | undefined;
    class?: string | undefined;
    style?: string | undefined;
    [key: string]: unknown;
  }

  let {
    options,
    fieldNames,
    variant = "default",
    virtual,
    selectable,
    checkable = false,
    showSelectAll = true,
    onChange,
    classNames,
    styles,
    indicator = true,
    label,
    indicatorSnippet,
    class: className,
    style,
    ...rest
  }: Props = $props();

  const resolvedFieldNames = $derived(
    fieldNames ?? ({ value: "value", label: "label" } as ListboxFieldNames<TItem>),
  );
</script>

<ListboxRoot
  {...rest}
  {variant}
  {selectable}
  {checkable}
  {onChange}
  class={cn(classNames?.root, className)}
  style={[styles?.root, style].filter(Boolean).join(";")}
>
  <ListboxBody
    {options}
    fieldNames={resolvedFieldNames}
    {virtual}
    {showSelectAll}
    {classNames}
    {styles}
    {indicator}
    labelSnippet={label}
    indicatorSnippet={indicatorSnippet}
  />
</ListboxRoot>
