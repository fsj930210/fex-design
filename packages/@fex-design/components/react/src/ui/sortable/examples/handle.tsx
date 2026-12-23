import {
  sortableDemoClassNames as classNames,
  sortableDemoHandleSlot,
  sortableDemoIds,
  sortableDemoRow,
} from '@fex-design/docs-shared/sortable-demo'
import { GripVerticalIcon } from '@fex-design/react/icons/grip-vertical'
import { Sortable, SortableHandle } from '@fex-design/react/ui/sortable'
import { cn } from '@fex-design/utils'
import { useState } from 'react'

/**
 * 行内容：把手在行首 / 行中 / 行尾完全由这段排版决定。
 * 组件不知道把手在哪，所以同一个列表里三种位置可以同时存在。
 */
function HandleRowContent({ id }: { id: string }) {
  const row = sortableDemoRow(id)
  const slot = sortableDemoHandleSlot(id)
  const handle = (
    <SortableHandle aria-label={`拖动 ${row.title} 调整顺序`}>
      <GripVerticalIcon className="size-4" />
    </SortableHandle>
  )

  if (slot === 'start') {
    return (
      <>
        {handle}
        <span className={classNames.rowTitle}>{row.title}</span>
        <span className={classNames.rowSpacer} />
        <span className={classNames.rowMeta}>{row.meta}</span>
      </>
    )
  }

  if (slot === 'middle') {
    return (
      <>
        <span className={classNames.rowTitle}>{row.title}</span>
        <span className={classNames.rowSpacer} />
        {handle}
        <span className={classNames.rowSpacer} />
        <span className={classNames.rowMeta}>{row.meta}</span>
      </>
    )
  }

  return (
    <>
      <span className={classNames.rowTitle}>{row.title}</span>
      <span className={classNames.rowSpacer} />
      <span className={classNames.rowMeta}>{row.meta}</span>
      {handle}
    </>
  )
}

export default function SortableHandleExample() {
  const [items, setItems] = useState(sortableDemoIds)

  return (
    <div className={classNames.stack}>
      {/* activation 是允许集合：只写 handle 时，item 其他位置不响应拖拽。 */}
      <Sortable
        items={items}
        activation={['handle']}
        onChange={(next) => setItems(next)}
        classNames={{
          item: cn(classNames.row, classNames.handleRow),
          handle: classNames.handle,
        }}
        renderItem={(id) => <HandleRowContent id={id} />}
      />
      <p className={classNames.feedback}>只有把手可以拖拽，顺序：{items.join('、')}</p>
    </div>
  )
}
