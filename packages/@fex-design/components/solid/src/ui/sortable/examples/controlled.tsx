import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { Button } from '@fex-design/solid/ui/button'
import { Sortable } from '@fex-design/solid/ui/sortable'
import { createSignal, For } from 'solid-js'
import type { SortableItems } from '@fex-design/solid/ui/sortable'

export default function SortableControlledExample() {
  const [items, setItems] = createSignal<string[]>([...sortableDemoIds])
  const [events, setEvents] = createSignal<Array<{ key: number; text: string }>>([])
  let sequence = 0

  const push = (text: string) => {
    sequence += 1
    setEvents((current) => [{ key: sequence, text }, ...current].slice(0, 4))
  }

  return (
    <div class={classNames.stack}>
      <div class="flex flex-wrap items-center gap-2">
        <Button variant="outlined" onClick={() => setItems([...sortableDemoIds])}>
          重置顺序
        </Button>
        <Button variant="outlined" onClick={() => setItems([...items()].reverse())}>
          外部逆序
        </Button>
        <span class={classNames.feedback}>外部顺序：{items().join('、')}</span>
      </div>
      <Sortable
        items={items()}
        onChange={(next: SortableItems) => {
          setItems(next as string[])
          push(`change → ${items().join('、')}`)
        }}
        onDragStart={({ active }) => push(`dragStart → ${active.id}`)}
        onDragOver={({ over }) => push(`dragOver → ${over ? over.id : '无'}`)}
        onDrop={({ over }) => push(`drop → ${over.id}`)}
        onDragEnd={({ dropped }) => push(`dragEnd → dropped=${dropped}`)}
        onDragCancel={({ reason }) => push(`dragCancel → ${reason}`)}
        classNames={{ item: classNames.row }}
      />
      <ul class={classNames.feedback}>
        <For each={events()} fallback={<li>尚未发生拖拽事件</li>}>
          {(event) => <li>{event.text}</li>}
        </For>
      </ul>
    </div>
  )
}
