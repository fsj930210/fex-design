import { GripVerticalIcon } from '@fex-design/solid/icons/grip-vertical'
import { SortableHandle, useSortable } from '@fex-design/solid/primitive/sortable'
import {
  TreeCheckbox,
  TreeItem,
  TreeTitle,
  TreeTrigger,
  type TreeCheckboxProps,
} from '@fex-design/solid/primitive/tree'
import type { TreeNodeData, TreeVisibleItem } from '@fex-design/core/tree/types'
import { isColumnVisible } from '@fex-design/core/table/column-visibility-model'
import { cn } from '@fex-design/utils'
import { Show, type JSX } from 'solid-js'
import { mergeStyle } from '../../primitives/merge-style'
import type { PanelGroup, PanelTreeNode } from './table-columns-panel-model'

type PanelSortable = ReturnType<typeof useSortable<string[]>>

// 断言原因：Solid tree primitive 的 TreeCheckbox 实现返回 accessor 函数（运行时由 Solid 的插入逻辑
// 当作响应式表达式调用），但它声明的返回类型是 JSX.Element，TS 因而拒绝把它当 JSX 组件使用。
const PanelTreeCheckbox = TreeCheckbox as unknown as (props: TreeCheckboxProps) => JSX.Element

export interface TableColumnsPanelItemProps {
  item: TreeVisibleItem<TreeNodeData>
  groupsByKey: ReadonlyMap<string, PanelGroup>
  enableReorder: boolean
  showCheckbox: boolean
  showHandle: boolean
  sortable: PanelSortable
}

/** 面板里的一行：拖拽把手 + 分组/叶列 + 勾选框 + 可见计数，内容由 TreeItem 提供行状态。 */
export function TableColumnsPanelItem(props: TableColumnsPanelItemProps) {
  const itemKey = () => String(props.item.key)
  const isGroup = () => !props.item.isLeaf
  const group = () => props.groupsByKey.get(itemKey())

  return (
    <TreeItem itemKey={props.item.key}>
      {(state) => (
        <div
          {...state.itemProps}
          {...(props.enableReorder ? props.sortable.getItemProps(itemKey()) : {})}
          class={cn(state.itemProps.class, 'pr-1')}
          style={mergeStyle(
            state.itemProps.style,
            props.enableReorder ? props.sortable.getItemStyle(itemKey()) : undefined,
          )}
        >
          <Show when={props.enableReorder && props.showHandle}>
            <SortableHandle
              {...props.sortable.getHandleProps(itemKey())}
              variant="text"
              aria-label={isGroup() ? `Drag ${props.item.title}` : `Drag ${itemKey()}`}
              class="inline-grid size-5 shrink-0 place-items-center p-0 text-muted-foreground"
            >
              <GripVerticalIcon class="size-3.5" aria-hidden="true" />
            </SortableHandle>
          </Show>
          <Show when={isGroup()}>
            <TreeTrigger itemKey={props.item.key} />
          </Show>
          <Show when={props.showCheckbox}>
            <PanelTreeCheckbox
              itemKey={props.item.key}
              aria-label={isGroup() ? `Toggle ${props.item.title}` : `Toggle ${itemKey()}`}
            />
          </Show>
          <TreeTitle class="min-w-0 flex-1 truncate text-sm">
            {String(props.item.title)}
          </TreeTitle>
          <Show when={props.showCheckbox && group()}>
            {(currentGroup) => (
              <span class="ml-auto text-[10px] tabular-nums text-muted-foreground">
                {currentGroup().columns.filter(isColumnVisible).length}/{currentGroup().columns.length}
              </span>
            )}
          </Show>
        </div>
      )}
    </TreeItem>
  )
}
