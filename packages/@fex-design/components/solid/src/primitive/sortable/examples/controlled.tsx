import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { Button } from '@fex-design/solid/primitive/button'
import { SortableItem, SortableOverlay, SortableRoot } from '@fex-design/solid/primitive/sortable'
import { createSignal, For } from 'solid-js'

export default function SortableControlledExample() {
  const [items, setItems] = createSignal<string[]>([...sortableDemoIds])
  const [events, setEvents] = createSignal<Array<{ key: number; text: string }>>([])
  let sequence = 0

  function push(text: string) {
    sequence += 1
    setEvents((current) => [{ key: sequence, text }, ...current].slice(0, 4))
  }

  return (
    <div class={classNames.stack}>
      <div class="flex flex-wrap items-center gap-2">
        <Button variant="outlined" onClick={() => setItems([...sortableDemoIds])}>
          重置顺序
        </Button>
        <Button
          variant="outlined"

          onClick={() =>
            // oxlint-disable-next-line unicorn/no-array-reverse -- 先复制再反转，不修改原数组
            setItems((current) => [...current].reverse())
          }
        >
          外部逆序
        </Button>
        <span class={classNames.feedback}>外部顺序：{items().join('、')}</span>
      </div>
      <SortableRoot
        items={items()}
        onChange={(next) => {
          setItems(next)
          push(`change → ${next.join('、')}`)
        }}
        onDragStart={({ active }) => push(`dragStart → ${active.id}`)}
        onDragOver={({ over }) => push(`dragOver → ${over ? over.id : '无'}`)}
        onDrop={({ over }) => push(`drop → ${over.id}`)}
        onDragEnd={({ dropped }) => push(`dragEnd → dropped=${dropped}`)}
        onDragCancel={({ reason }) => push(`dragCancel → ${reason}`)}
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
            <SortableOverlay class={classNames.row}>{({ activeId }) => activeId}</SortableOverlay>
          </>
        )}
      </SortableRoot>
      <ul class={classNames.feedback}>
        {events().length === 0 ? <li>尚未发生拖拽事件</li> : null}
        <For each={events()}>{(event) => <li>{event.text}</li>}</For>
      </ul>
    </div>
  )
}
