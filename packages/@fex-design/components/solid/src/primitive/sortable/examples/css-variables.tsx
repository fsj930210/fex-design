import {
  sortableDemoClassNames as classNames,
  sortableDemoCssVariables,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { Button } from '@fex-design/solid/primitive/button'
import { SortableItem, SortableOverlay, SortableRoot } from '@fex-design/solid/primitive/sortable'
import { createSignal, For } from 'solid-js'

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
      <SortableRoot
        items={items()}
        onChange={(next) => setItems(next)}
        style={sortableDemoCssVariables[indigo() ? 'indigo' : 'violet']}
      >
        {(state) => (
          <>
            <For each={state.items}>
              {(id) => (
                <SortableItem id={id} class={classNames.row}>
                  {id}
                </SortableItem>
              )}
            </For>
            {/* 浮层留在 Root 内，所以和 Item 拿到的是同一组变量。 */}
            <SortableOverlay class={classNames.row}>{({ activeId }) => activeId}</SortableOverlay>
          </>
        )}
      </SortableRoot>
      <p class={classNames.feedback}>拖动任一项，变量统一改变背景、边框、圆角与文字颜色。</p>
    </div>
  )
}
