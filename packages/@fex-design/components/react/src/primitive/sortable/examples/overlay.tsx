import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { SortableItem, SortableOverlay, SortableRoot } from '@fex-design/react/primitive/sortable'
import { cn } from '@fex-design/utils'
import { useState } from 'react'

export default function SortableOverlayExample() {
  const [items, setItems] = useState(sortableDemoIds)

  return (
    <div className={classNames.stack}>
      <SortableRoot items={items} onChange={(next) => setItems(next)}>
        {(state) => (
          <>
            {state.items.map((id) => (
              <SortableItem key={id} id={id} className={classNames.row}>
                {id}
              </SortableItem>
            ))}
            {/* 浮层留在 Root 内继承行样式与 CSS 变量；这里只额外加重阴影与描边。 */}
            <SortableOverlay className={cn(classNames.row, classNames.overlayLift)}>
              {({ activeId }) => activeId}
            </SortableOverlay>
          </>
        )}
      </SortableRoot>
      <p className={classNames.feedback}>拖动时原位置变淡，跟随指针的是浮层副本</p>
    </div>
  )
}
