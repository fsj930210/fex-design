import {
  sortableCustomRenderClassNames as ui,
  sortableCustomRenderDetail,
  sortableDemoIds,
  sortableDemoRow,
  sortableDemoTitles,
} from '@fex-design/docs-shared/sortable-demo'
import { SortableItem, SortableOverlay, SortableRoot } from '@fex-design/solid/primitive/sortable'
import { createSignal, For } from 'solid-js'

/**
 * 业务系统里已有的卡片组件（真实项目中是独立文件）：
 * 只认 id / index，不 import 任何 Sortable API，也不知道自己会被拖拽。
 */
function TaskCard(props: { id: string; index: number }) {
  const row = () => sortableDemoRow(props.id)
  const detail = () => sortableCustomRenderDetail(props.id)

  return (
    <div class={ui.card}>
      <span class={ui.index}>{props.index}</span>
      <div class={ui.body}>
        <span class={ui.title}>{row().title}</span>
        <span class={ui.description}>{detail().description}</span>
      </div>
      <span class={ui.status}>{detail().status}</span>
      <span class={ui.meta}>{row().meta}</span>
    </div>
  )
}

/** 已有 UI 零改造接入：Item 只提供外壳与手势，卡片组件自己渲染内容与样式。 */
export default function SortableCustomRenderExample() {
  const [items, setItems] = createSignal<string[]>([...sortableDemoIds])

  return (
    <div class={ui.stack}>
      <SortableRoot items={items()} onChange={(next) => setItems(next as string[])} class={ui.list}>
        {(state) => (
          <>
            <For each={state.items as string[]}>
              {(id, index) => (
                <SortableItem id={id} class={ui.itemShell}>
                  <TaskCard id={id} index={index() + 1} />
                </SortableItem>
              )}
            </For>
            {/* 浮层沿用 itemShell 这层透明外壳，里面的卡片和行里是同一个组件 */}
            <SortableOverlay class={ui.itemShell}>
              {({ activeId }) => (
                <TaskCard id={activeId} index={items().indexOf(String(activeId)) + 1} />
              )}
            </SortableOverlay>
          </>
        )}
      </SortableRoot>
      <p class={ui.feedback}>拖动卡片调整发布顺序：{sortableDemoTitles(items())}</p>
    </div>
  )
}
