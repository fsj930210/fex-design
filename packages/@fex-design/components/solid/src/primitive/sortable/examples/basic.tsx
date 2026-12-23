import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
  sortableDemoInitialHint,
} from '@fex-design/docs-shared/sortable-demo'
import { SortableItem, SortableOverlay, SortableRoot } from '@fex-design/solid/primitive/sortable'
import { createSignal, For } from 'solid-js'

export default function SortableBasicExample() {
  const [items, setItems] = createSignal<string[]>([...sortableDemoIds])
  const [hint, setHint] = createSignal(sortableDemoInitialHint)

  return (
    <div class={classNames.stack}>
      <SortableRoot
        items={items()}
        onChange={(next) => {
          setItems(next)
          setHint(`当前顺序：${next.join('、')}`)
        }}
        onDragStart={({ active }) => setHint(`正在拖动「${active.id}」`)}
        onDragCancel={({ reason }) => setHint(`已取消拖拽（${reason}）`)}
      >
        {(state) => (
          <>
            <For each={state.items}>
              {(id) => (
                <SortableItem id={id} class={classNames.row}>
                  {id}
                </SortableItem>
              )}
            </For>
            {/* 浮层与 Item 用同一份行样式：浮层是 item 的副本，样式共用一份才不会漂移。 */}
            <SortableOverlay class={classNames.row}>{({ activeId }) => activeId}</SortableOverlay>
          </>
        )}
      </SortableRoot>
      <p class={classNames.feedback}>{hint()}</p>
    </div>
  )
}
