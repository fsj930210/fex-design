import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { Sortable } from '@fex-design/solid/ui/sortable'
import { cn } from '@fex-design/utils'
import { createSignal } from 'solid-js'
import type { SortableItems } from '@fex-design/solid/ui/sortable'

export default function SortableAxisExample() {
  const [vertical, setVertical] = createSignal<string[]>([...sortableDemoIds])
  const [horizontal, setHorizontal] = createSignal<string[]>(sortableDemoIds.slice(0, 3))

  return (
    <div class={classNames.stack}>
      <section class="grid gap-2">
        <span class={classNames.columnTitle}>纵向（默认）：按 Y 轴判断换位</span>
        <Sortable
          items={vertical()}
          class={classNames.list}
          onChange={(next: SortableItems) => setVertical(next as string[])}
          classNames={{ item: classNames.row }}
        />
      </section>
      <section class="grid gap-2">
        <span class={classNames.columnTitle}>横向：按 X 轴判断换位</span>
        <Sortable
          items={horizontal()}
          axis="x"
          class={classNames.axis}
          onChange={(next: SortableItems) => setHorizontal(next as string[])}
          classNames={{ item: cn(classNames.row, classNames.axisItem) }}
        />
      </section>
    </div>
  )
}
