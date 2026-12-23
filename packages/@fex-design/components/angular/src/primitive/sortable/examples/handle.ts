import {
  sortableDemoClassNames,
  sortableDemoHandleSlot,
  sortableDemoIds,
  sortableDemoRow,
} from '@fex-design/docs-shared/sortable-demo'
import {
  SortableRoot,
  SortableHandle,
  SortableItem,
  SortableOverlay,
  type SortableActivation,
  type SortableItems,
} from '@fex-design/angular/primitive/sortable'
import { NgTemplateOutlet } from '@angular/common'
import { Button } from '@fex-design/angular/primitive/button'
import { GripVerticalIcon } from '@fex-design/angular/icons/grip-vertical'
import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { cn } from '@fex-design/utils'

@Component({
  selector: 'sortable-handle-example',
  standalone: true,
  imports: [
    SortableRoot,
    SortableItem,
    SortableHandle,
    SortableOverlay,
    NgTemplateOutlet,
    Button,
    GripVerticalIcon,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './handle.html',
})
export class SortableHandleExample {
  readonly classNames = sortableDemoClassNames
  readonly handleRowClass = cn(sortableDemoClassNames.row, sortableDemoClassNames.handleRow)
  readonly activation: SortableActivation[] = ['handle']
  readonly items = signal<string[]>([...sortableDemoIds])
  readonly slotOf = sortableDemoHandleSlot
  readonly titleOf = (id: string) => sortableDemoRow(id).title
  readonly metaOf = (id: string) => sortableDemoRow(id).meta

  hint() {
    return `只有把手可以拖拽，顺序：${this.items().join('、')}`
  }

  onChange(next: SortableItems) {
    this.items.set(next as string[])
  }
}
