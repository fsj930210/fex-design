import {
  sortableTreeChildrenContainerId,
  sortableTreeClassNames as classNames,
  sortableTreeDefaultExpandedKeys,
  sortableTreeItems,
  sortableTreeParentOf as parentOf,
  sortableTreeRootContainerId,
  sortableTreeTitle,
} from '@fex-design/docs-shared/sortable-demo'
import {
  SortableItem,
  SortableOverlay,
  SortableRegion,
  SortableRoot,
  type SortableDropContext,
  type SortableItems,
} from '@fex-design/solid/primitive/sortable'
import { ChevronRightIcon } from '@fex-design/solid/icons/chevron'
import { cn } from '@fex-design/utils'
import { createSignal, For } from 'solid-js'

/**
 * 树形排序：和 UI 示例用同一套逻辑——不用组件库的 Tree，自己递归拼一棵简单的树。
 * 每层一个 SortableRegion，节点和它的子容器在同一个 DOM 单元里，
 * 所以拖父节点时整棵子树跟着换位。
 * 行区用 core 的实时预览顺序驱动，拖拽过程中就能看到让位与交换。
 */

const rootContainerId = sortableTreeRootContainerId
const rowHeight = 32
const indent = 16

function depthOf(id: string): number {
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
function Row(props: RowProps) {
  return (
    <div
      class={cn(classNames.row, props.elevated && classNames.overlayRow)}
      style={{ height: `${rowHeight}px`, 'margin-inline-start': `${props.depth * indent}px` }}
    >
      {props.leaf ? (
        <span aria-hidden="true" class="size-5 shrink-0" />
      ) : (
        <button
          type="button"
          class="inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/50"
          aria-expanded={props.expanded}
          aria-label={'展开或收起 ' + sortableTreeTitle(props.id)}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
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

interface TreeNodeProps {
  id: string
  containerId: string
  items: Record<string, string[]>
  expandedKeys: readonly string[]
  onToggle: (id: string) => void
}

/** 一个节点：可拖动的行 + 它这一层的子容器，收起时不渲染子容器。 */
function TreeNode(props: TreeNodeProps) {
  const childContainerId = () => sortableTreeChildrenContainerId(props.id)
  const childIds = () => props.items[childContainerId()] ?? []
  const expanded = () => props.expandedKeys.includes(props.id)

  return (
    <div class={classNames.node}>
      <SortableItem id={props.id} containerId={props.containerId} class={classNames.shell}>
        <Row
          id={props.id}
          depth={depthOf(props.id)}
          leaf={childIds().length === 0}
          expanded={expanded()}
          onToggle={() => props.onToggle(props.id)}
        />
      </SortableItem>
      {expanded() && childIds().length > 0 ? (
        <SortableRegion containerId={childContainerId()} class={classNames.children}>
          <For each={childIds()}>
            {(childId) => (
              <TreeNode
                id={childId}
                containerId={childContainerId()}
                items={props.items}
                expandedKeys={props.expandedKeys}
                onToggle={props.onToggle}
              />
            )}
          </For>
        </SortableRegion>
      ) : null}
    </div>
  )
}

export default function SortableTreeExample() {
  const [items, setItems] = createSignal<Record<string, string[]>>({ ...sortableTreeItems })
  const [expandedKeys, setExpandedKeys] = createSignal<readonly string[]>([
    ...sortableTreeDefaultExpandedKeys,
  ])

  const toggle = (id: string) =>
    setExpandedKeys((keys) =>
      keys.includes(id) ? keys.filter((key) => key !== id) : [...keys, id],
    )

  return (
    <SortableRoot
      items={items()}
      onChange={(next) => setItems(next as Record<string, string[]>)}
      // 只在同一层里换位置：容器就是层级，跨层（含拖进自己的子孙）一律不放行。
      canDrop={({ snapshot }: SortableDropContext<SortableItems>) =>
        snapshot.activeContainerId === snapshot.overContainerId
      }
      class={cn(classNames.tree, 'w-full gap-0')}
    >
      {(state) => (
        <>
          <SortableRegion containerId={rootContainerId} class={classNames.children}>
            <For each={(state.items as Record<string, string[]>)[rootContainerId] ?? []}>
              {(id) => (
                <TreeNode
                  id={id}
                  containerId={rootContainerId}
                  items={state.items as Record<string, string[]>}
                  expandedKeys={expandedKeys()}
                  onToggle={toggle}
                />
              )}
            </For>
          </SortableRegion>
          <SortableOverlay class={classNames.overlayShell}>
            {({ activeId }) => (
              <Row
                id={String(activeId)}
                depth={depthOf(String(activeId))}
                leaf
                expanded={false}
                elevated
              />
            )}
          </SortableOverlay>
        </>
      )}
    </SortableRoot>
  )
}
