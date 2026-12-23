import {
  sortableDemoBoard,
  sortableDemoClassNames as classNames,
} from '@fex-design/docs-shared/sortable-demo'
import { Sortable } from '@fex-design/react/ui/sortable'
import { useState } from 'react'

export default function SortableMultiContainerExample() {
  const [items, setItems] = useState<Record<string, string[]>>({ ...sortableDemoBoard })

  return (
    <div className={classNames.stack}>
      {/* 一个 Root 下多个区域：跨容器拖拽由 core 统一处理，变更一次性给完整 items。 */}
      <Sortable
        items={items}
        onChange={(next) => setItems(next)}
        className={classNames.board}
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
      <p className={classNames.feedback}>
        待办 {items.todo?.length ?? 0} 项 / 已完成 {items.done?.length ?? 0} 项
      </p>
    </div>
  )
}
