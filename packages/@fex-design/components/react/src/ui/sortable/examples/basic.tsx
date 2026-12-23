import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
  sortableDemoInitialHint,
} from '@fex-design/docs-shared/sortable-demo'
import { Sortable } from '@fex-design/react/ui/sortable'
import { useState } from 'react'

export default function SortableBasicExample() {
  const [items, setItems] = useState(sortableDemoIds)
  const [hint, setHint] = useState(sortableDemoInitialHint)

  return (
    <div className={classNames.stack}>
      <Sortable
        items={items}
        onChange={(next) => {
          setItems(next)
          setHint(`当前顺序：${next.join('、')}`)
        }}
        onDragStart={({ active }) => setHint(`正在拖动「${active.id}」`)}
        onDragCancel={({ reason }) => setHint(`已取消拖拽（${reason}）`)}
        classNames={{ item: classNames.row }}
      />
      <p className={classNames.feedback}>{hint}</p>
    </div>
  )
}
