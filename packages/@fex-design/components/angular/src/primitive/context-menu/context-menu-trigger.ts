import {
  Directive,
  HostListener,
  inject,
  input,
} from '@angular/core'
import type { AfterViewInit, OnDestroy } from '@angular/core'
import { ContextMenuRoot } from './context-menu-root'
import { PopoverTrigger } from '../popover/popover-trigger'
import { eventInfo } from '../popover/event-info'

@Directive({
  selector: 'button[contextMenuTrigger], input[contextMenuTrigger], div[contextMenuTrigger], span[contextMenuTrigger]',
  standalone: true,
  host: {
    '[attr.aria-haspopup]': "'menu'",
    '[attr.data-state]': "root.snapshot().overlay.open ? 'open' : 'closed'",
  },
})
export class ContextMenuTrigger extends PopoverTrigger implements AfterViewInit, OnDestroy {
  protected readonly root = inject(ContextMenuRoot)
  readonly payload = input<unknown>(undefined, { alias: 'contextMenuTrigger' })

  override ngAfterViewInit() {
    super.ngAfterViewInit()
    this.root.referenceElement = this.element
  }

  override contextMenu(event: Event) {
    if (event.defaultPrevented) return
    this.popover.syncOptions()
    this.root.openFromTrigger(event, this.payload())
  }

  @HostListener('keydown', ['$event'])
  keydown(event: Event) {
    if (!(event instanceof KeyboardEvent)) return
    if ((event.shiftKey && event.key === 'F10') || event.key === 'ContextMenu') {
      event.preventDefault()
      const element = this.element
      const rect = element.getBoundingClientRect()
      this.root.controller.openAt(
        { payload: this.payload(), element, clientX: rect.left, clientY: rect.bottom, event },
        eventInfo(event),
      )
    }
  }

  override ngOnDestroy() {
    if (this.root.referenceElement === this.element) {
      this.root.referenceElement = null
    }
    super.ngOnDestroy()
  }
}




