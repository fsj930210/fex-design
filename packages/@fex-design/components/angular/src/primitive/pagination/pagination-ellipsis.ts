import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core'
import { MoreIcon } from '@fex-design/angular/icons/more'
import { ChevronsLeftIcon } from '@fex-design/angular/icons/chevrons-left'
import { ChevronsRightIcon } from '@fex-design/angular/icons/chevrons-right'
import {
  paginationEllipsisClassName,
  paginationEllipsisJumpIconClassName,
  paginationEllipsisMoreClassName,
} from '@fex-design/components-styles/pagination'
import { PaginationState } from './pagination-state'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { listenNativeEvent } from '@fex-design/angular/directives/listen-native-event'

@Component({
  selector: 'span[paginationEllipsis], button[paginationEllipsis]',
  standalone: true,
  imports: [MoreIcon, ChevronsLeftIcon, ChevronsRightIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClassName()',
    'data-slot': 'pagination-ellipsis',
    '[attr.data-jump]': 'interactive() ? direction() : null',
    '[attr.aria-hidden]': 'interactive() ? null : "true"',
    '[attr.aria-label]':
      'interactive() ? (direction() === "prev" ? state.snapshot().labels.jumpPrev : state.snapshot().labels.jumpNext) : null',
  },
  templateUrl: './pagination-ellipsis.html',
})
export class PaginationEllipsis {
  readonly class = input<string>()
  readonly direction = input<'prev' | 'next'>()
  readonly state = inject(PaginationState)
  protected readonly interactive = computed(
    () => this.direction() !== undefined && !this.state.snapshot().disabled,
  )
  protected readonly moreClassName = paginationEllipsisMoreClassName
  protected readonly jumpIconClassName = paginationEllipsisJumpIconClassName
  protected readonly hostClassName = createHostClassName(
    () =>
      this.interactive()
        ? paginationEllipsisClassName({ size: this.state.size(), interactive: true })
        : paginationEllipsisClassName({ size: this.state.size() }),
    () => this.class(),
  )
  constructor() {
    listenNativeEvent('click', (event) => this.click(event))
  }
  click(event: MouseEvent) {
    if (event.defaultPrevented || !this.interactive()) return
    this.state.controller.jumpPages(this.direction()!)
  }
}
