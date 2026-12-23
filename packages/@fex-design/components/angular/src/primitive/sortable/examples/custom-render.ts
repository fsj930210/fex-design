import {
  sortableCustomRenderClassNames,
  sortableCustomRenderDetail,
  sortableDemoIds,
  sortableDemoRow,
  sortableDemoTitles,
} from '@fex-design/docs-shared/sortable-demo'
import {
  SortableRoot,
  SortableItem,
  SortableOverlay,
  type SortableItems,
} from '@fex-design/angular/primitive/sortable'
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
  viewChild,
} from '@angular/core'

/**
 * 业务系统里已有的卡片组件（真实项目中是独立文件）：
 * 只认 id / index，不 import 任何 SortableRoot API，也不知道自己会被拖拽。
 * 模板没有根容器，宿主元素本身就是卡片，指令可以直接贴在它上面。
 */
@Component({
  selector: 'sortable-task-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // 视觉由组件自己负责；外层 Item 是透明壳，active 态通过 group/card 传递。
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
  readonly ui = sortableCustomRenderClassNames
  readonly rowOf = sortableDemoRow
  readonly detailOf = sortableCustomRenderDetail
}

/** 已有 UI 零改造接入：指令贴在已有组件宿主上，不额外包一层 DOM。 */
@Component({
  selector: 'sortable-custom-render-example',
  standalone: true,
  imports: [SortableRoot, SortableItem, SortableOverlay, SortableTaskCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './custom-render.html',
})
export class SortableCustomRenderExample {
  readonly ui = sortableCustomRenderClassNames
  readonly rowOf = sortableDemoRow
  readonly titlesOf = sortableDemoTitles
  readonly items = signal<string[]>([...sortableDemoIds])
  readonly root = viewChild.required<SortableRoot>('root')
  readonly activeId = computed(() => String(this.root().snapshot().activeId ?? ''))
  readonly activeIndex = computed(() => {
    const id = this.root().snapshot().activeId
    return id ? (this.items() as string[]).indexOf(String(id)) + 1 : 0
  })

  onChange(next: SortableItems) {
    this.items.set(next as string[])
  }
}
