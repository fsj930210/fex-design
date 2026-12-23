import { sortableDemoIds } from '@fex-design/docs-shared/sortable-demo'
import { Sortable, SortableHandle } from '@fex-design/react/ui/sortable'
import { useState } from 'react'

export default function SortableSemanticStylesExample() {
  const [items, setItems] = useState(sortableDemoIds)

  return (
    <div className="grid w-full gap-3">
      <Sortable
        items={items}
        onChange={setItems}
        classNames={{
          root: 'rounded-lg bg-violet-50/60 p-2',
          item: 'bg-white ring-1 ring-violet-200',
          handle: 'text-violet-500',
          overlay: 'ring-1 ring-violet-300',
        }}
        styles={{
          item: { borderRadius: '0.75rem' },
          overlay: { borderRadius: '0.75rem' },
        }}
        renderItem={(id) => (
          <>
            {id}
            <SortableHandle />
          </>
        )}
      />
      <p className="text-muted-foreground text-xs">
        classNames 与 styles 分别作用于 root、item、handle、overlay。
      </p>
    </div>
  )
}
