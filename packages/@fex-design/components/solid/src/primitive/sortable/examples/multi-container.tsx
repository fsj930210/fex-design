import {
  sortableDemoBoard,
  sortableDemoClassNames as classNames,
} from '@fex-design/docs-shared/sortable-demo'
import {
  SortableItem,
  SortableOverlay,
  SortableRegion,
  SortableRoot,
} from '@fex-design/solid/primitive/sortable'
import { createSignal, For } from 'solid-js'

const columns = [
  { containerId: 'todo', title: '待办' },
  { containerId: 'done', title: '已完成' },
]

export default function SortableMultiContainerExample() {
  const [items, setItems] = createSignal<Record<string, string[]>>({ ...sortableDemoBoard })

  return (
    <div class={classNames.stack}>
      {/* 一个 Root 下多个 Region：跨容器拖拽由 core 统一处理，变更一次性给完整 items。 */}
      <SortableRoot items={items()} class={classNames.board} onChange={(next) => setItems(next)}>
        {(state) => (
          <>
            <For each={columns}>
              {(column) => (
                <SortableRegion containerId={column.containerId} class={classNames.column}>
                  <span class={classNames.columnTitle}>{column.title}</span>
                  <For each={state.items[column.containerId] ?? []}>
                    {(id) => (
                      <SortableItem id={id} containerId={column.containerId} class={classNames.row}>
                        {id}
                      </SortableItem>
                    )}
                  </For>
                </SortableRegion>
              )}
            </For>
            <SortableOverlay class={classNames.row}>{({ activeId }) => activeId}</SortableOverlay>
          </>
        )}
      </SortableRoot>
      <p class={classNames.feedback}>
        待办 {items().todo?.length ?? 0} 项 / 已完成 {items().done?.length ?? 0} 项
      </p>
    </div>
  )
}
