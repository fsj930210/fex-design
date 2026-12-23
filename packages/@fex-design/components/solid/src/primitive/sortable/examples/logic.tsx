import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
  sortableDemoRow,
} from '@fex-design/docs-shared/sortable-demo'
import { sortableItemClassName } from '@fex-design/components-styles/sortable'
import { Button } from '@fex-design/solid/primitive/button'
import { arrayMove, useSortable } from '@fex-design/solid/primitive/sortable'
import { cn } from '@fex-design/utils'
import { createSignal, For } from 'solid-js'

/** 只用逻辑入口手写 DOM：不引入任何 Sortable 部件。 */
export default function SortableCreateSortableExample() {
  const [items, setItems] = createSignal<string[]>([...sortableDemoIds])
  const sortable = useSortable(() => ({
    items: items(),
    onChange: (next) => setItems(next),
  }))

  return (
    <div class={classNames.stack}>
      <div {...sortable.getContainerProps()} class={classNames.list}>
        <For each={sortable.previewItems()}>
          {(id) => (
            <div
              {...sortable.getItemProps(id)}
              class={cn(sortableItemClassName, classNames.row)}
              style={sortable.getItemStyle(id)}
              data-active={sortable.getItemState(id).active || undefined}
            >
              <span class={classNames.rowTitle}>{sortableDemoRow(id).title}</span>
              <span class={classNames.rowMeta}>{sortableDemoRow(id).meta}</span>
            </div>
          )}
        </For>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Button
          variant="outlined"

          onClick={() => setItems(arrayMove(items(), 0, items().length - 1))}
        >
          arrayMove(0 → 末位)
        </Button>
        <span class={classNames.feedback}>
          activeId={sortable.snapshot().activeId ?? 'null'} / dragging=
          {String(sortable.snapshot().dragging)}
        </span>
      </div>
    </div>
  )
}
