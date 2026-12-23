import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
  afterEveryRender,
} from '@angular/core'
import { tableHeadClassName, tableHeadEllipsisClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { tableAlignClassName, type TableColumnAlign } from './helpers/table-align'

export interface TableHeadProps {
  ellipsis?: boolean | { title?: boolean }
  align?: TableColumnAlign
  class?: string
  title?: string
}

@Component({
  selector: 'th[tableHead]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClassName()',
    'data-slot': 'table-head',
    '[attr.title]': 'resolvedTitle()',
  },
  templateUrl: './table-head.html',
})
export class TableHead {
  readonly ellipsis = input<boolean | { title?: boolean }>(false)
  readonly align = input<TableColumnAlign>()
  readonly class = input<string>()
  readonly title = input<string>()
  protected readonly truncated = computed(() => Boolean(this.ellipsis()))
  protected readonly withTitle = computed(() => {
    const value = this.ellipsis()
    return typeof value === 'object' && value !== null ? value.title !== false : true
  })
  protected readonly ellipsisClassName = tableHeadEllipsisClassName
  private readonly content = viewChild<ElementRef<HTMLElement>>('content')
  private readonly projectedText = signal<string | undefined>(undefined)
  private readonly element = inject(ElementRef<HTMLElement>).nativeElement
  protected readonly resolvedTitle = computed(() => {
    if (this.title() !== undefined) return this.title()
    if (!this.truncated() || !this.withTitle()) return undefined
    return this.projectedText()
  })
  protected readonly hostClassName = createHostClassName(
    () => cn(tableHeadClassName, tableAlignClassName(this.align())),
    () => this.class(),
  )
  constructor() {
    afterEveryRender({
      read: () => {
        const node = this.content()?.nativeElement
        if (!node) return
        const children = Array.from(node.childNodes)
        const textOnly = children.every((child) => child.nodeType === Node.TEXT_NODE || child.nodeType === Node.COMMENT_NODE)
        const next = textOnly ? (node.textContent ?? '') : undefined
        if (next !== this.projectedText()) this.projectedText.set(next)
      },
    })
    // keep element referenced for future DOM measurement parity
    void this.element
  }
}
