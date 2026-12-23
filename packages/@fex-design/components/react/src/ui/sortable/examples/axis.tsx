import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { Sortable } from '@fex-design/react/ui/sortable'
import { cn } from '@fex-design/utils'
import { useState } from 'react'
import type { SortableAxis } from '@fex-design/react/ui/sortable'

function AxisList({ axis, title }: { axis: SortableAxis; title: string }) {
  const [items, setItems] = useState(sortableDemoIds.slice(0, axis === 'x' ? 3 : 4))

  return (
    <section className="grid gap-2">
      <span className={classNames.columnTitle}>{title}</span>
      <Sortable
        items={items}
        axis={axis}
        overlay={false}
        onChange={(next) => setItems(next)}
        className={axis === 'x' ? classNames.axis : classNames.list}
        classNames={{
          item: axis === 'x' ? cn(classNames.row, classNames.axisItem) : classNames.row,
        }}
      />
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
