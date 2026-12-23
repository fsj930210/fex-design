import {
  sortableCustomRenderClassNames as ui,
  sortableCustomRenderDetail,
  sortableDemoIds,
  sortableDemoRow,
  sortableDemoTitles,
} from '@fex-design/docs-shared/sortable-demo'
import { Sortable } from '@fex-design/solid/ui/sortable'
import { createSignal } from 'solid-js'
import type { SortableItems } from '@fex-design/solid/ui/sortable'

/**
 * 业务系统里已有的卡片组件（真实项目中是独立文件）：
 * 只认 id / index，不 import 任何 Sortable API，也不知道自己会被拖拽。
 */
function TaskCard(props: { id: string; index: number }) {
  return (
    <div class={ui.card}>
      <span class={ui.index}>{props.index}</span>
      <div class={ui.body}>
        <span class={ui.title}>{sortableDemoRow(props.id).title}</span>
        <span class={ui.description}>{sortableCustomRenderDetail(props.id).description}</span>
      </div>
      <span class={ui.status}>{sortableCustomRenderDetail(props.id).status}</span>
      <span class={ui.meta}>{sortableDemoRow(props.id).meta}</span>
    </div>
  )
}

/** 已有 UI 零改造接入：renderItem 返回已有组件，排序能力由 Sortable 包在行外壳上。 */
export default function SortableCustomRenderExample() {
  const [items, setItems] = createSignal<string[]>([...sortableDemoIds])

  return (
    <div class={ui.stack}>
      <Sortable
        items={items()}
        onChange={(next: SortableItems) => setItems(next as string[])}
        class={ui.list}
        classNames={{ item: ui.itemShell }}
        renderItem={(id, { index }) => <TaskCard id={id} index={index + 1} />}
      />
      <p class={ui.feedback}>拖动卡片调整发布顺序：{sortableDemoTitles(items())}</p>
    </div>
  )
}
