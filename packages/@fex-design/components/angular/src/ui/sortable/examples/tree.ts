import {
  sortableTreeChildrenContainerId,
  sortableTreeClassNames as classNames,
  sortableTreeDefaultExpandedKeys,
  sortableTreeItems,
  sortableTreeParentOf as parentOf,
  sortableTreeRootContainerId,
  sortableTreeTitle,
} from '@fex-design/docs-shared/sortable-demo'
import {
  SortableRoot,
  SortableItem,
  SortableRegion,
  type SortableClassNames,
  type SortableDropContext,
  type SortableItems,
} from '@fex-design/angular/ui/sortable'
import { ChevronDownIcon } from '@fex-design/angular/icons/chevron-down'
import { cn } from '@fex-design/utils'
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  signal,
} from '@angular/core'

/**
 * 树形排序：不用组件库的 Tree，自己在 rows 模板里递归拼一棵简单的树。
 * 每层一个 SortableRegion，节点和它的子容器在同一个 DOM 单元里，
 * 所以拖父节点时整棵子树跟着换位，和 Primitive 示例是同一套模型。
 * 行区用 core 的实时预览顺序驱动，拖拽过程中就能看到让位与交换。
 */

const rootContainerId = sortableTreeRootContainerId
const rowHeight = 32
const indent = 16

function depthOf(id: string): number {
  let depth = 0
  let parent = parentOf[id] ?? null
  while (parent) {
    depth += 1
    parent = parentOf[parent] ?? null
  }
  return depth
}

/** 一行：箭头 + 标题，缩进按层级算。浮层复用同一行，只是不带交互。 */
@Component({
  selector: 'sortable-tree-row',
  standalone: true,
  imports: [ChevronDownIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div [class]="rowClass()" [style]="rowStyle()">
      @if (leaf()) {
        <span aria-hidden="true" class="size-5 shrink-0"></span>
      } @else {
        <button
          type="button"
          class="inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/50"
          [attr.aria-expanded]="expanded()"
          [attr.aria-label]="'展开或收起 ' + title()"
          (pointerdown)="$event.stopPropagation()"
          (click)="$event.stopPropagation(); toggle()"
        >
          <svg
            chevronDownIcon
            [class]="
              expanded()
                ? 'size-4 transition-transform'
                : 'size-4 transition-transform -rotate-90'
            "
          ></svg>
        </button>
      }
      <span
        class="inline-flex min-w-0 w-max max-w-full items-center truncate rounded-md px-2 py-1 text-sm"
        >{{ title() }}</span
      >
    </div>
  `,
})
export class SortableTreeRow {
  readonly id = input.required<string>()
  readonly depth = input.required<number>()
  readonly leaf = input(false)
  readonly expanded = input(false)
  readonly elevated = input(false)
  readonly onToggle = input<(() => void) | undefined>(undefined)

  protected readonly title = computed(() => sortableTreeTitle(this.id()))
  protected readonly rowClass = computed(() =>
    cn(classNames.row, this.elevated() && classNames.overlayRow),
  )
  protected readonly rowStyle = computed(
    () => `height:${rowHeight}px;margin-inline-start:${this.depth() * indent}px`,
  )

  protected toggle() {
    this.onToggle()?.()
  }
}

/** 一个节点：可拖动的行 + 它这一层的子容器，收起时不渲染子容器。 */
@Component({
  selector: 'sortable-tree-node',
  standalone: true,
  imports: [SortableItem, SortableRegion, SortableTreeRow, forwardRef(() => SortableTreeNode)],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid' },
  template: `
    <div class="grid">
      <div [sortableItem]="id()" [containerId]="containerId()" [class]="shellClass">
        <sortable-tree-row
          [id]="id()"
          [depth]="depth()"
          [leaf]="childIds().length === 0"
          [expanded]="expanded()"
          [onToggle]="toggle"
        />
      </div>
      @if (expanded() && childIds().length > 0) {
        <div [sortableRegion]="childContainerId()" class="grid">
          @for (childId of childIds(); track childId) {
            <sortable-tree-node
              [id]="childId"
              [containerId]="childContainerId()"
              [items]="items()"
              [expandedKeys]="expandedKeys()"
              [onToggle]="onToggle()"
            />
          }
        </div>
      }
    </div>
  `,
})
export class SortableTreeNode {
  readonly id = input.required<string>()
  readonly containerId = input.required<string>()
  readonly items = input.required<Record<string, string[]>>()
  readonly expandedKeys = input.required<readonly string[]>()
  readonly onToggle = input.required<(id: string) => void>()

  protected readonly shellClass = classNames.shell
  protected readonly childContainerId = computed(() => sortableTreeChildrenContainerId(this.id()))
  protected readonly childIds = computed(() => this.items()[this.childContainerId()] ?? [])
  protected readonly depth = computed(() => depthOf(this.id()))
  protected readonly expanded = computed(() => this.expandedKeys().includes(this.id()))
  protected readonly toggle = () => this.onToggle()(this.id())
}

@Component({
  selector: 'sortable-tree-example',
  standalone: true,
  imports: [SortableRoot, SortableRegion, SortableTreeNode],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tree.html',
})
export class SortableTreeExample {
  readonly classNames = classNames
  readonly rootContainerId = rootContainerId
  readonly treeClass = cn(classNames.tree, 'w-full gap-0')
  readonly overlayClassNames: SortableClassNames = { overlay: classNames.overlayShell }
  readonly overlayRowClass = cn(classNames.row, classNames.overlayRow)
  readonly items = signal<Record<string, string[]>>({ ...sortableTreeItems })
  readonly expandedKeys = signal<readonly string[]>([...sortableTreeDefaultExpandedKeys])

  readonly toggle = (id: string) =>
    this.expandedKeys.update((keys) =>
      keys.includes(id) ? keys.filter((key) => key !== id) : [...keys, id],
    )

  // 只在同一层里换位置：容器就是层级，跨层（含拖进自己的子孙）一律不放行。
  readonly canDrop = ({ snapshot }: SortableDropContext<SortableItems>) =>
    snapshot.activeContainerId === snapshot.overContainerId

  title(id: string) {
    return sortableTreeTitle(id)
  }

  overlayRowStyle(id: string) {
    return `height:${rowHeight}px;margin-inline-start:${depthOf(id) * indent}px`
  }

  onChange(next: SortableItems) {
    this.items.set({ ...(next as Record<string, string[]>) })
  }
}
