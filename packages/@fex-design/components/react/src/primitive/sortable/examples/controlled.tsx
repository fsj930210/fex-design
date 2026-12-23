import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { Button } from '@fex-design/react/primitive/button'
import { SortableItem, SortableOverlay, SortableRoot } from '@fex-design/react/primitive/sortable'
import { useRef, useState } from 'react'

export default function SortableControlledExample() {
  const [items, setItems] = useState(sortableDemoIds)
  const [events, setEvents] = useState<Array<{ key: number; text: string }>>([])
  const sequence = useRef(0)

  const push = (text: string) => {
    sequence.current += 1
    setEvents((current) => [{ key: sequence.current, text }, ...current].slice(0, 4))
  }

  return (
    <div className={classNames.stack}>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outlined" onClick={() => setItems(sortableDemoIds)}>
          重置顺序
        </Button>
        <Button
          variant="outlined"

          onClick={() =>
            // oxlint-disable-next-line unicorn/no-array-reverse -- 先复制再反转，不修改原数组
            setItems((current) => [...current].reverse())
          }
        >
          外部逆序
        </Button>
        <span className={classNames.feedback}>外部顺序：{items.join('、')}</span>
      </div>
      <SortableRoot
        items={items}
        onChange={(next) => {
          setItems(next)
          push(`change → ${next.join('、')}`)
        }}
        onDragStart={({ active }) => push(`dragStart → ${active.id}`)}
        onDragOver={({ over }) => push(`dragOver → ${over ? over.id : '无'}`)}
        onDrop={({ over }) => push(`drop → ${over.id}`)}
        onDragEnd={({ dropped }) => push(`dragEnd → dropped=${dropped}`)}
        onDragCancel={({ reason }) => push(`dragCancel → ${reason}`)}
      >
        {(state) => (
          <>
            {state.items.map((id) => (
              <SortableItem key={id} id={id} className={classNames.row}>
                {id}
              </SortableItem>
            ))}
            <SortableOverlay className={classNames.row}>
              {({ activeId }) => activeId}
            </SortableOverlay>
          </>
        )}
      </SortableRoot>
      <ul className={classNames.feedback}>
        {events.length === 0 ? <li>尚未发生拖拽事件</li> : null}
        {events.map((event) => (
          <li key={event.key}>{event.text}</li>
        ))}
      </ul>
    </div>
  )
}
