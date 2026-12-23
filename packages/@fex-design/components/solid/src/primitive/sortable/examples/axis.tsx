import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { SortableItem, SortableOverlay, SortableRoot } from '@fex-design/solid/primitive/sortable'
import { cn } from '@fex-design/utils'
import { createSignal, For } from 'solid-js'

function AxisList(props: { axis: 'x' | 'y'; title: string }) {
  const [items, setItems] = createSignal<string[]>(
    props.axis === 'x' ? sortableDemoIds.slice(0, 3) : [...sortableDemoIds],
  )
  const itemClass = () =>
    props.axis === 'x' ? cn(classNames.row, classNames.axisItem) : classNames.row

  return (
    <section class="grid gap-2">
      <span class={classNames.columnTitle}>{props.title}</span>
      <SortableRoot
        items={items()}
        axis={props.axis}
        class={props.axis === 'x' ? classNames.axis : classNames.list}
        onChange={(next) => setItems(next)}
      >
        {(state) => (
          <>
            <For each={state.items}>
              {(id) => (
                <SortableItem id={id} class={itemClass()}>
                  {id}
                </SortableItem>
              )}
            </For>
            <SortableOverlay class={itemClass()}>{({ activeId }) => activeId}</SortableOverlay>
          </>
        )}
      </SortableRoot>
    </section>
  )
}

export default function SortableAxisExample() {
  return (
    <div class={classNames.stack}>
      <AxisList axis="y" title="纵向（默认）：按 Y 轴判断换位" />
      <AxisList axis="x" title="横向：按 X 轴判断换位" />
    </div>
  )
}
