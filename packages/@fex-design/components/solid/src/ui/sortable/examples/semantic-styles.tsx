import { sortableDemoIds } from '@fex-design/docs-shared/sortable-demo'
import { Sortable, SortableHandle } from '@fex-design/solid/ui/sortable'
import { createSignal } from 'solid-js'
import type { SortableItems } from '@fex-design/solid/ui/sortable'

export default function SortableSemanticStylesExample() {
  const [items, setItems] = createSignal<string[]>([...sortableDemoIds])

  return (
    <div class="grid w-full gap-3">
      <Sortable
        items={items()}
        onChange={(next: SortableItems) => setItems(next as string[])}
        classNames={{
          root: 'rounded-lg bg-violet-50/60 p-2',
          item: 'bg-white ring-1 ring-violet-200',
          handle: 'text-violet-500',
          overlay: 'bg-white ring-1 ring-violet-300',
        }}
        styles={{
          item: { 'border-radius': '0.75rem' },
          overlay: { 'border-radius': '0.75rem' },
        }}
        renderItem={(id) => (
          <>
            {id}
            <SortableHandle />
          </>
        )}
      />
      <p class="text-muted-foreground text-xs">
        classNames 与 styles 分别作用于 root、item、handle、overlay。
      </p>
    </div>
  )
}
