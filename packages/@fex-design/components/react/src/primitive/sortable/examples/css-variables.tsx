import {
  sortableDemoClassNames as classNames,
  sortableDemoCssVariables,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { Button } from '@fex-design/react/primitive/button'
import { SortableItem, SortableOverlay, SortableRoot } from '@fex-design/react/primitive/sortable'
import { useState, type CSSProperties } from 'react'

export default function SortableCssVariablesExample() {
  const [items, setItems] = useState(sortableDemoIds)
  const [indigo, setIndigo] = useState(false)
  const preset = indigo ? 'indigo' : 'violet'

  return (
    <div className={classNames.stack}>
      <div className={classNames.presetRow}>
        <Button variant="outlined" onClick={() => setIndigo((value) => !value)}>
          切换为{indigo ? '紫色' : '靛蓝'}主题
        </Button>
        <span className={classNames.presetValue}>
          当前：{indigo ? '靛蓝' : '紫色'}；变量从 Root 继承到 Item 与 Overlay。
        </span>
      </div>
      <SortableRoot
        items={items}
        onChange={(next) => setItems(next)}
        style={sortableDemoCssVariables[preset] as CSSProperties}
      >
        {(state) => (
          <>
            {state.items.map((id) => (
              <SortableItem key={id} id={id} className={classNames.row}>
                {id}
              </SortableItem>
            ))}
            {/* 浮层留在 Root 内，所以和 Item 拿到的是同一组变量。 */}
            <SortableOverlay className={classNames.row}>
              {({ activeId }) => activeId}
            </SortableOverlay>
          </>
        )}
      </SortableRoot>
      <p className={classNames.feedback}>拖动任一项，变量统一改变背景、边框、圆角与文字颜色。</p>
    </div>
  )
}
