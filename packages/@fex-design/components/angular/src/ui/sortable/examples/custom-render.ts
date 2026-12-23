import {
  sortableCustomRenderClassNames as ui,
  sortableCustomRenderDetail,
  sortableDemoIds,
  sortableDemoRow,
  sortableDemoTitles,
} from '@fex-design/docs-shared/sortable-demo'
import {
  SortableRoot,
  type SortableClassNames,
  type SortableItems,
} from '@fex-design/angular/ui/sortable'
import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core'

/**
 * 业务系统里已有的卡片组件（真实项目中是独立文件）：
 * 只认 id / index，不 import 任何 SortableRoot API，也不知道自己会被拖拽。
 */
@Component({
  selector: 'sortable-task-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'ui.card' },
  template: `
    <span [class]="ui.index">{{ taskIndex() }}</span>
    <div [class]="ui.body">
      <span [class]="ui.title">{{ rowOf(taskId()).title }}</span>
      <span [class]="ui.description">{{ detailOf(taskId()).description }}</span>
    </div>
    <span [class]="ui.status">{{ detailOf(taskId()).status }}</span>
    <span [class]="ui.meta">{{ rowOf(taskId()).meta }}</span>
  `,
})
export class SortableTaskCard {
  // 用明确命名 + 默认值：避免和 DOM 的 id 属性混淆，也避开 required input 在
  // @for 创建阶段读取时的 NG0950。
  readonly taskId = input('')
  readonly taskIndex = input(0)
  readonly ui = ui
  readonly rowOf = sortableDemoRow
  readonly detailOf = sortableCustomRenderDetail
}

/** 已有 UI 零改造接入：卡片直接作为行内容，排序能力由 SortableRoot 提供。 */
@Component({
  selector: 'sortable-custom-render-ui-example',
  standalone: true,
  imports: [SortableRoot, SortableTaskCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './custom-render.html',
})
export class SortableCustomRenderUiExample {
  readonly ui = ui
  readonly items = signal<string[]>([...sortableDemoIds])
  readonly cardClassNames: SortableClassNames = {
    item: ui.itemShell,
  }

  titlesOf(ids: readonly string[]) {
    return sortableDemoTitles(ids)
  }

  onChange(next: SortableItems) {
    this.items.set(next as string[])
  }
}
