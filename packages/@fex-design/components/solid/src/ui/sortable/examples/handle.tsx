import {
  sortableDemoClassNames as classNames,
  sortableDemoHandleSlot,
  sortableDemoIds,
  sortableDemoRow,
} from '@fex-design/docs-shared/sortable-demo'
import { GripVerticalIcon } from '@fex-design/solid/icons/grip-vertical'
import { Sortable, SortableHandle } from '@fex-design/solid/ui/sortable'
import { cn } from '@fex-design/utils'
import { createSignal, Match, Switch } from 'solid-js'
import type { SortableItems } from '@fex-design/solid/ui/sortable'

/**
 * 行内容：把手在行首 / 行中 / 行尾完全由这段排版决定。
 * 组件不知道把手在哪，所以同一个列表里三种位置可以同时存在。
 */
function HandleRowContent(props: { id: string }) {
  const row = () => sortableDemoRow(props.id)
  const slot = () => sortableDemoHandleSlot(props.id)
  const handle = () => (
    <SortableHandle aria-label={`拖动 ${row().title} 调整顺序`}>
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
      <Sortable
        items={items()}
        activation={['handle']}
        onChange={(next: SortableItems) => setItems(next as string[])}
        classNames={{
          item: cn(classNames.row, classNames.handleRow),
          handle: classNames.handle,
        }}
        renderItem={(id) => <HandleRowContent id={id} />}
      />
      <p class={classNames.feedback}>只有把手可以拖拽，顺序：{items().join('、')}</p>
    </div>
  )
}
