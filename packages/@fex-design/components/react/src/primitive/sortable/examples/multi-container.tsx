import {
  sortableDemoBoard,
  sortableDemoClassNames as classNames,
} from '@fex-design/docs-shared/sortable-demo'
import {
  SortableItem,
  SortableOverlay,
  SortableRegion,
  SortableRoot,
} from '@fex-design/react/primitive/sortable'
import { useState } from 'react'

const columns = [
  { containerId: 'todo', title: '待办' },
  { containerId: 'done', title: '已完成' },
]

export default function SortableMultiContainerExample() {
  const [items, setItems] = useState<Record<string, string[]>>({ ...sortableDemoBoard })

  return (
    <div className={classNames.stack}>
      {/* 一个 Root 下多个 Region：跨容器拖拽由 core 统一处理，变更一次性给完整 items。 */}
      <SortableRoot items={items} onChange={(next) => setItems(next)} className={classNames.board}>
        {(state) => (
          <>
            {columns.map((column) => (
              <SortableRegion
                key={column.containerId}
                containerId={column.containerId}
                className={classNames.column}
              >
                <span className={classNames.columnTitle}>{column.title}</span>
                {state.items[column.containerId]?.map((id) => (
                  <SortableItem
                    key={id}
                    id={id}
                    containerId={column.containerId}
                    className={classNames.row}
                  >
                    {id}
                  </SortableItem>
                ))}
              </SortableRegion>
            ))}
            <SortableOverlay className={classNames.row}>
              {({ activeId }) => activeId}
            </SortableOverlay>
          </>
        )}
      </SortableRoot>
      <p className={classNames.feedback}>
        待办 {items.todo?.length ?? 0} 项 / 已完成 {items.done?.length ?? 0} 项
      </p>
    </div>
  )
}
