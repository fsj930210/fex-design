import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
  sortableDemoRow,
} from '@fex-design/docs-shared/sortable-demo'
import { sortableItemClassName } from '@fex-design/components-styles/sortable'
import { Button } from '@fex-design/react/primitive/button'
import { arrayMove, useSortable } from '@fex-design/react/primitive/sortable'
import { cn } from '@fex-design/utils'
import { useState } from 'react'

/** 只用逻辑入口手写 DOM：不引入任何 Sortable 部件。 */
export default function SortableUseSortableExample() {
  const [items, setItems] = useState(sortableDemoIds)
  const sortable = useSortable({ items, onChange: (next) => setItems(next) })

  return (
    <div className={classNames.stack}>
      <div {...sortable.getContainerProps()} className={classNames.list}>
        {(sortable.previewItems as string[]).map((id) => {
          const state = sortable.getItemState(id)

          return (
            <div
              key={id}
              {...sortable.getItemProps(id)}
              className={cn(sortableItemClassName, classNames.row)}
              style={sortable.getItemStyle(id)}
              data-active={state.active || undefined}
            >
              <span className={classNames.rowTitle}>{sortableDemoRow(id).title}</span>
              <span className={classNames.rowMeta}>{sortableDemoRow(id).meta}</span>
            </div>
          )
        })}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outlined"

          onClick={() => setItems(arrayMove(items, 0, items.length - 1))}
        >
          arrayMove(0 → 末位)
        </Button>
        <span className={classNames.feedback}>
          activeId={sortable.activeId ?? 'null'} / dragging={String(sortable.dragging)}
        </span>
      </div>
    </div>
  )
}
