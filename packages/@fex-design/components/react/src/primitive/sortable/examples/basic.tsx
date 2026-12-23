import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
  sortableDemoInitialHint,
} from '@fex-design/docs-shared/sortable-demo'
import { SortableItem, SortableOverlay, SortableRoot } from '@fex-design/react/primitive/sortable'
import { useState } from 'react'

export default function SortableBasicExample() {
  const [items, setItems] = useState(sortableDemoIds)
  const [hint, setHint] = useState(sortableDemoInitialHint)

  return (
    <div className={classNames.stack}>
      <SortableRoot
        items={items}
        onChange={(next) => {
          setItems(next)
          setHint(`当前顺序：${next.join('、')}`)
        }}
        onDragStart={({ active }) => setHint(`正在拖动「${active.id}」`)}
        onDragCancel={({ reason }) => setHint(`已取消拖拽（${reason}）`)}
      >
        {(state) => (
          <>
            {state.items.map((id) => (
              <SortableItem key={id} id={id} className={classNames.row}>
                {id}
              </SortableItem>
            ))}
            {/* 浮层与 Item 用同一份行样式：浮层是 item 的副本，样式共用一份才不会漂移。 */}
            <SortableOverlay className={classNames.row}>
              {({ activeId }) => activeId}
            </SortableOverlay>
          </>
        )}
      </SortableRoot>
      <p className={classNames.feedback}>{hint}</p>
    </div>
  )
}
