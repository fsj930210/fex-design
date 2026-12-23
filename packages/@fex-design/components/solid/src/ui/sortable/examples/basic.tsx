import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
  sortableDemoInitialHint,
} from '@fex-design/docs-shared/sortable-demo'
import { Sortable } from '@fex-design/solid/ui/sortable'
import { createSignal } from 'solid-js'
import type { SortableItems } from '@fex-design/solid/ui/sortable'

export default function SortableBasicExample() {
  const [items, setItems] = createSignal<string[]>([...sortableDemoIds])
  const [hint, setHint] = createSignal(sortableDemoInitialHint)

  return (
    <div class={classNames.stack}>
      <Sortable
        items={items()}
        onChange={(next: SortableItems) => {
          setItems(next as string[])
          setHint(`当前顺序：${items().join('、')}`)
        }}
        onDragStart={({ active }) => setHint(`正在拖动「${active.id}」`)}
        onDragCancel={({ reason }) => setHint(`已取消拖拽（${reason}）`)}
        classNames={{ item: classNames.row }}
      />
      <p class={classNames.feedback}>{hint()}</p>
    </div>
  )
}
