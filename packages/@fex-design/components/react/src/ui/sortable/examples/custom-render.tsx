import {
  sortableCustomRenderClassNames as ui,
  sortableCustomRenderDetail,
  sortableDemoIds,
  sortableDemoRow,
  sortableDemoTitles,
} from '@fex-design/docs-shared/sortable-demo'
import { cn } from '@fex-design/utils'
import { Sortable } from '@fex-design/react/ui/sortable'
import { useState } from 'react'

/**
 * 业务系统里已有的卡片组件（真实项目中是独立文件）：
 * 只认 id / index，不 import 任何 Sortable API，也不知道自己会被拖拽。
 */
function TaskCardBody({ id, index }: { id: string; index: number }) {
  const row = sortableDemoRow(id)
  const detail = sortableCustomRenderDetail(id)

  return (
    <>
      <span className={ui.index}>{index}</span>
      <div className={ui.body}>
        <span className={ui.title}>{row.title}</span>
        <span className={ui.description}>{detail.description}</span>
      </div>
      <span className={ui.status}>{detail.status}</span>
      <span className={ui.meta}>{row.meta}</span>
    </>
  )
}

function TaskCard({ id, index, className }: { id: string; index: number; className?: string }) {
  return (
    <div className={cn(className, ui.card)}>
      <TaskCardBody id={id} index={index} />
    </div>
  )
}

/** 已有 UI 零改造接入：renderItem 返回已有组件，排序能力由 Sortable 包在行外壳上。 */
export default function SortableCustomRenderExample() {
  const [items, setItems] = useState<string[]>([...sortableDemoIds])

  return (
    <div className={ui.stack}>
      {/* 不写 overlay：浮层沿用 itemShell 这层透明外壳，里面的卡片和行里是同一个组件。 */}
      <Sortable
        items={items}
        onChange={(next) => setItems(next)}
        className={ui.list}
        classNames={{ item: ui.itemShell }}
        renderItem={(id, { index }) => <TaskCard id={id} index={index + 1} />}
      />
      <p className={ui.feedback}>拖动卡片调整发布顺序：{sortableDemoTitles(items)}</p>
    </div>
  )
}
