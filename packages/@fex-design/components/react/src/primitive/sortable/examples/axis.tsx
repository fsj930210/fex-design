import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { cn } from '@fex-design/utils'
import {
  SortableItem,
  SortableOverlay,
  SortableRoot,
  type SortableAxis,
} from '@fex-design/react/primitive/sortable'
import { useState } from 'react'

function AxisList({ axis, title }: { axis: SortableAxis; title: string }) {
  const [items, setItems] = useState(sortableDemoIds.slice(0, axis === 'x' ? 3 : 4))
  const itemClassName = axis === 'x' ? cn(classNames.row, classNames.axisItem) : classNames.row

  return (
    <section className="grid gap-2">
      <span className={classNames.columnTitle}>{title}</span>
      <SortableRoot
        items={items}
        axis={axis}
        onChange={(next) => setItems(next)}
        className={axis === 'x' ? classNames.axis : classNames.list}
      >
        {(state) => (
          <>
            {state.items.map((id) => (
              <SortableItem key={id} id={id} className={itemClassName}>
                {id}
              </SortableItem>
            ))}
            <SortableOverlay className={itemClassName}>
              {({ activeId }) => activeId}
            </SortableOverlay>
          </>
        )}
      </SortableRoot>
    </section>
  )
}

export default function SortableAxisExample() {
  return (
    <div className={classNames.stack}>
      <AxisList axis="y" title="纵向（默认）：按 Y 轴判断换位" />
      <AxisList axis="x" title="横向：按 X 轴判断换位" />
    </div>
  )
}
