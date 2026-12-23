import {
  sortableDemoBoard,
  sortableDemoClassNames as classNames,
} from '@fex-design/docs-shared/sortable-demo'
import { Sortable } from '@fex-design/solid/ui/sortable'
import { createSignal } from 'solid-js'
import type { SortableItems } from '@fex-design/solid/ui/sortable'

export default function SortableMultiContainerExample() {
  const [items, setItems] = createSignal<Record<string, string[]>>({ ...sortableDemoBoard })

  return (
    <div class={classNames.stack}>
      {/* 一个 Root 下多个区域：跨容器拖拽由 core 统一处理，变更一次性给完整 items。 */}
      <Sortable
        items={items()}
        onChange={(next: SortableItems) => setItems(next as Record<string, string[]>)}
        class={classNames.board}
        regions={[
          { containerId: 'todo', label: '待办' },
          { containerId: 'done', label: '已完成' },
        ]}
        classNames={{
          item: classNames.row,
          region: classNames.column,
          regionLabel: classNames.columnTitle,
        }}
      />
      <p class={classNames.feedback}>
        待办 {items().todo?.length ?? 0} 项 / 已完成 {items().done?.length ?? 0} 项
      </p>
    </div>
  )
}
