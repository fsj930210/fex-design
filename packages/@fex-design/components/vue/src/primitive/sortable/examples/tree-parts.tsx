/// <reference types="vue/jsx" />
import { defineComponent, type PropType } from 'vue'
import {
  sortableTreeChildrenContainerId,
  sortableTreeClassNames as classNames,
  sortableTreeParentOf as parentOf,
  sortableTreeTitle,
} from '@fex-design/docs-shared/sortable-demo'
import {
  SortableItem,
  SortableRegion,
} from '@fex-design/vue/primitive/sortable'
import { ChevronRightIcon } from '@fex-design/vue/icons/chevron'
import { cn } from '@fex-design/utils'

export const rowHeight = 32
export const indent = 16

export function depthOf(id: string): number {
  let depth = 0
  let parent = parentOf[id] ?? null
  while (parent) {
    depth += 1
    parent = parentOf[parent] ?? null
  }
  return depth
}

interface RowProps {
  id: string
  depth: number
  leaf: boolean
  expanded: boolean
  elevated?: boolean
  onToggle?: () => void
}

/** 一行：箭头 + 标题，缩进按层级算。浮层复用同一行，只是不带交互。 */
export function renderRow(props: RowProps) {
  return (
    <div
      class={cn(classNames.row, props.elevated && classNames.overlayRow)}
      style={{ height: `${rowHeight}px`, marginInlineStart: `${props.depth * indent}px` }}
    >
      {props.leaf ? (
        <span aria-hidden="true" class="size-5 shrink-0" />
      ) : (
        <button
          type="button"
          class="inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/50"
          aria-expanded={props.expanded}
          aria-label={'展开或收起 ' + sortableTreeTitle(props.id)}
          onPointerdown={(event: PointerEvent) => event.stopPropagation()}
          onClick={(event: MouseEvent) => {
            event.stopPropagation()
            props.onToggle?.()
          }}
        >
          <ChevronRightIcon
            class={cn('size-4 transition-transform', props.expanded && 'rotate-90')}
          />
        </button>
      )}
      <span class="inline-flex min-w-0 w-max max-w-full items-center truncate rounded-md px-2 py-1 text-sm">
        {sortableTreeTitle(props.id)}
      </span>
    </div>
  )
}

/** 树节点：节点和它的子容器在同一个 DOM 单元里，拖父节点时整棵子树跟着换位。 */
export const TreeNode = defineComponent({
  name: 'SortableTreeNode',
  props: {
    id: { type: String, required: true },
    containerId: { type: String, required: true },
    items: { type: Object as PropType<Record<string, string[]>>, required: true },
    expandedKeys: { type: Array as PropType<readonly string[]>, required: true },
    onToggle: { type: Function as PropType<(id: string) => void>, required: true },
  },
  setup(props) {
    return () => {
      const childContainerId = sortableTreeChildrenContainerId(props.id)
      const childIds = props.items[childContainerId] ?? []
      const expanded = props.expandedKeys.includes(props.id)

      return (
        <div class={classNames.node}>
          <SortableItem
            id={props.id}
            containerId={props.containerId}
            class={classNames.shell}
            v-slots={{
              default: () =>
                renderRow({
                  id: props.id,
                  depth: depthOf(props.id),
                  leaf: childIds.length === 0,
                  expanded,
                  onToggle: () => props.onToggle(props.id),
                }),
            }}
          />
          {expanded && childIds.length > 0 ? (
            <SortableRegion
              containerId={childContainerId}
              class={classNames.children}
              v-slots={{
                default: () =>
                  childIds.map((childId) => (
                    <TreeNode
                      key={childId}
                      id={childId}
                      containerId={childContainerId}
                      items={props.items}
                      expandedKeys={props.expandedKeys}
                      onToggle={props.onToggle}
                    />
                  )),
              }}
            />
          ) : null}
        </div>
      )
    }
  },
})

export { classNames, sortableTreeTitle }
