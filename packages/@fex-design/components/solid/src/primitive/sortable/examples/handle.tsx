import {
  sortableDemoClassNames as classNames,
  sortableDemoHandleSlot,
  sortableDemoIds,
  sortableDemoRow,
} from '@fex-design/docs-shared/sortable-demo'
import { GripVerticalIcon } from '@fex-design/solid/icons/grip-vertical'
import {
  SortableHandle,
  SortableItem,
  SortableOverlay,
  SortableRoot,
} from '@fex-design/solid/primitive/sortable'
import { cn } from '@fex-design/utils'
import { createSignal, For, Match, Switch } from 'solid-js'

/**
 * 行内容：把手在行首 / 行中 / 行尾完全由这段排版决定。
 * 组件不知道把手在哪，所以同一个列表里三种位置可以同时存在。
 */
function HandleRowContent(props: { id: string }) {
  const row = () => sortableDemoRow(props.id)
  const slot = () => sortableDemoHandleSlot(props.id)
  const handle = () => (
    <SortableHandle class={classNames.handle} aria-label={`拖动 ${row().title} 调整顺序`}>
      <GripVerticalIcon class="size-4" />
    </SortableHandle>
  )

  return (
    <Switch>
      <Match when={slot() === 'start'}>
        {handle()}
        <span class={classNames.rowTitle}>{row().title}</span>
        <span class={classNames.rowSpacer} />
        <span class={classNames.rowMeta}>{row().meta}</span>
      </Match>
      <Match when={slot() === 'middle'}>
        <span class={classNames.rowTitle}>{row().title}</span>
        <span class={classNames.rowSpacer} />
        {handle()}
        <span class={classNames.rowSpacer} />
        <span class={classNames.rowMeta}>{row().meta}</span>
      </Match>
      <Match when={slot() === 'end'}>
        <span class={classNames.rowTitle}>{row().title}</span>
        <span class={classNames.rowSpacer} />
        <span class={classNames.rowMeta}>{row().meta}</span>
        {handle()}
      </Match>
    </Switch>
  )
}

export default function SortableHandleExample() {
  const [items, setItems] = createSignal<string[]>([...sortableDemoIds])

  return (
    <div class={classNames.stack}>
      {/* activation 是允许集合：只写 handle 时，item 其他位置不响应拖拽。 */}
      <SortableRoot items={items()} activation={['handle']} onChange={(next) => setItems(next)}>
        {(state) => (
          <>
            <For each={state.items}>
              {(id) => (
                <SortableItem id={id} class={cn(classNames.row, classNames.handleRow)}>
                  <HandleRowContent id={id} />
                </SortableItem>
              )}
            </For>
            {/* 浮层复用同一段行内容与同一份行样式，改排版也不会和 item 脱节。 */}
            <SortableOverlay class={cn(classNames.row, classNames.handleRow)}>
              {({ activeId }) => <HandleRowContent id={activeId} />}
            </SortableOverlay>
          </>
        )}
      </SortableRoot>
      <p class={classNames.feedback}>只有把手可以拖拽，顺序：{items().join('、')}</p>
    </div>
  )
}
