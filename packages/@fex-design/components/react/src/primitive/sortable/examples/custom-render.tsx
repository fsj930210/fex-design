import {
  sortableCustomRenderClassNames as ui,
  sortableCustomRenderDetail,
  sortableDemoIds,
  sortableDemoRow,
  sortableDemoTitles,
} from '@fex-design/docs-shared/sortable-demo'
import { SortableItem, SortableOverlay, SortableRoot } from '@fex-design/react/primitive/sortable'
import { useState } from 'react'

/**
 * 业务系统里已有的卡片组件（真实项目中是独立文件）：
 * 只认 id / index，不 import 任何 Sortable API，也不知道自己会被拖拽。
 */
function TaskCard({ id, index }: { id: string; index: number }) {
  const row = sortableDemoRow(id)
  const detail = sortableCustomRenderDetail(id)

  return (
    <div className={ui.card}>
      <span className={ui.index}>{index}</span>
      <div className={ui.body}>
        <span className={ui.title}>{row.title}</span>
        <span className={ui.description}>{detail.description}</span>
      </div>
      <span className={ui.status}>{detail.status}</span>
      <span className={ui.meta}>{row.meta}</span>
    </div>
  )
}

/** 已有 UI 零改造接入：Item 只提供外壳与手势，卡片组件自己渲染内容与样式。 */
export default function SortableCustomRenderExample() {
  const [items, setItems] = useState<string[]>([...sortableDemoIds])

  return (
    <div className={ui.stack}>
      <SortableRoot items={items} onChange={(next) => setItems(next)} className={ui.list}>
        {(state) => (
          <>
            {(state.items as string[]).map((id, index) => (
              <SortableItem key={id} id={id} className={ui.itemShell}>
                <TaskCard id={id} index={index + 1} />
              </SortableItem>
            ))}
            {/* 浮层沿用 itemShell 这层透明外壳，里面的卡片和行里是同一个组件 */}
            <SortableOverlay className={ui.itemShell}>
              {({ activeId }) => <TaskCard id={activeId} index={items.indexOf(activeId) + 1} />}
            </SortableOverlay>
          </>
        )}
      </SortableRoot>
      <p className={ui.feedback}>拖动卡片调整发布顺序：{sortableDemoTitles(items)}</p>
    </div>
  )
}
