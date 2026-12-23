import {
  sortableDemoClassNames as classNames,
  sortableDemoCssVariables,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { Button } from '@fex-design/solid/ui/button'
import { Sortable } from '@fex-design/solid/ui/sortable'
import { createSignal } from 'solid-js'
import type { SortableItems } from '@fex-design/solid/ui/sortable'

export default function SortableCssVariablesExample() {
  const [items, setItems] = createSignal<string[]>([...sortableDemoIds])
  const [indigo, setIndigo] = createSignal(false)

  return (
    <div class={classNames.stack}>
      <div class={classNames.presetRow}>
        <Button variant="outlined" onClick={() => setIndigo((value) => !value)}>
          切换为{indigo() ? '紫色' : '靛蓝'}主题
        </Button>
        <span class={classNames.presetValue}>
          当前：{indigo() ? '靛蓝' : '紫色'}；变量从 Root 继承到 Item 与 Overlay。
        </span>
      </div>
      <Sortable
        items={items()}
        style={sortableDemoCssVariables[indigo() ? 'indigo' : 'violet']}
        onChange={(next: SortableItems) => setItems(next as string[])}
        classNames={{ item: classNames.row }}
      />
      <p class={classNames.feedback}>拖动任一项，变量统一改变背景、边框、圆角与文字颜色。</p>
    </div>
  )
}
