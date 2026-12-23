import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { SortableItem, SortableOverlay, SortableRoot } from '@fex-design/solid/primitive/sortable'
import { cn } from '@fex-design/utils'
import { createSignal, For } from 'solid-js'

export default function SortableOverlayExample() {
  const [items, setItems] = createSignal<string[]>([...sortableDemoIds])

  return (
    <div class={classNames.stack}>
      <SortableRoot items={items()} onChange={(next) => setItems(next)}>
        {(state) => (
          <>
            <For each={state.items}>
              {(id) => (
                <SortableItem id={id} class={classNames.row}>
                  {id}
                </SortableItem>
              )}
            </For>
            {/* 浮层留在 Root 内继承行样式与 CSS 变量；这里只额外加重阴影与描边。 */}
            <SortableOverlay class={cn(classNames.row, classNames.overlayLift)}>
              {({ activeId }) => activeId}
            </SortableOverlay>
          </>
        )}
      </SortableRoot>
      <p class={classNames.feedback}>拖动时原位置变淡，跟随指针的是浮层副本</p>
    </div>
  )
}
