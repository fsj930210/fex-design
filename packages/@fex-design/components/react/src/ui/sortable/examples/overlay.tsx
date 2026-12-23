import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { Sortable } from '@fex-design/react/ui/sortable'
import { cn } from '@fex-design/utils'
import { useState } from 'react'

export default function SortableOverlayExample() {
  const [items, setItems] = useState(sortableDemoIds)

  return (
    <div className={classNames.stack}>
      {/* 不给 overlay 就自动沿用 item 样式；这里额外加重一档，演示 overlay 可以单独覆盖。 */}
      <Sortable
        items={items}
        onChange={(next) => setItems(next)}
        classNames={{
          item: classNames.row,
          overlay: cn(classNames.row, classNames.overlayLift),
        }}
      />
      <p className={classNames.feedback}>浮层复用行内容与行样式，只把阴影和描边加重一档</p>
    </div>
  )
}
