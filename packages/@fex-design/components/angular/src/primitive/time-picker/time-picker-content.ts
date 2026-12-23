import { getTimePickerDirection } from '@fex-design/core/time-picker/scroll'
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  HostListener,
  inject,
  input,
  type AfterViewInit,
  type OnDestroy,
} from '@angular/core'
import { cn } from '@fex-design/utils'
import { popoverContentClassName } from '@fex-design/components-styles/popover'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { Popover } from '../popover'
import { eventInfo } from '../popover/event-info'
import { POPOVER_BINDING, type PopoverBinding } from '../popover/context'
import { TimePickerRoot } from './time-picker-root'

@Component({
  selector: 'div[timePickerContent]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.role]': 'popoverEnabled() ? role() : null',
    '[attr.tabindex]': 'popoverEnabled() ? -1 : null',
    '[attr.data-slot]': "popoverEnabled() ? 'popover-content' : null",
    '[class]': 'hostClassName()',
    '[attr.dir]': 'direction()',
    '[style.position]': "popoverEnabled() ? 'var(--floating-strategy, absolute)' : null",
    '[style.left]': "popoverEnabled() ? 'var(--floating-x, 0px)' : null",
    '[style.top]': "popoverEnabled() ? 'var(--floating-y, 0px)' : null",
    '[style.width]': "popoverEnabled() ? 'var(--floating-reference-width)' : null",
    '[style.max-width]': "popoverEnabled() ? 'var(--floating-available-width)' : null",
    '[style.max-height]': "popoverEnabled() ? 'var(--floating-available-height)' : null",
    '[style.transform-origin]': "popoverEnabled() ? 'var(--floating-transform-origin)' : null",
    '[hidden]': "popoverEnabled() ? popover.snapshot().phase === 'closed' : null",
    '[attr.inert]': "popoverEnabled() ? (popover.snapshot().open ? null : '') : null",
    '[attr.data-state]': "popoverEnabled() ? (popover.snapshot().open ? 'open' : 'closed') : null",
    '[attr.data-phase]': 'popoverEnabled() ? popover.snapshot().phase : null',
    '[attr.data-side]': 'popoverEnabled() ? popover.snapshot().side : null',
    '[attr.data-align]': 'popoverEnabled() ? popover.snapshot().align : null',
    '[attr.data-placement]': 'popoverEnabled() ? popover.snapshot().placement : null',
  },
  template: '<ng-content />',
})
export class TimePickerContent implements AfterViewInit, OnDestroy {
  private readonly elementRef = inject<ElementRef<HTMLDivElement>>(ElementRef)
  private readonly nativeDirection = this.elementRef.nativeElement.getAttribute('dir')
  private readonly root = inject(TimePickerRoot)
  protected readonly popover: PopoverBinding =
    inject(POPOVER_BINDING, { optional: true }) ?? inject(Popover)
  protected readonly popoverEnabled = this.root.popoverEnabled
  readonly role = input('dialog')
  readonly className = input('', { alias: 'class' })
  readonly element = this.elementRef.nativeElement
  protected readonly hostClassName = createHostClassName(() =>
    cn(
      this.popoverEnabled() ? popoverContentClassName() : '',
      'overflow-hidden p-0',
      this.className(),
    ),
  )
  protected readonly direction = computed(() => {
    this.popover.snapshot()
    return this.nativeDirection ?? getTimePickerDirection(this.popover.referenceElement)
  })

  @HostListener('pointerenter', ['$event'])
  pointerEnter(event: Event) {
    if (!this.popoverEnabled() || event.defaultPrevented) return
    this.popover.overlay.content.pointerEnter(eventInfo(event))
  }

  @HostListener('pointerleave', ['$event'])
  pointerLeave(event: Event) {
    if (!this.popoverEnabled() || event.defaultPrevented) return
    this.popover.overlay.content.pointerLeave(eventInfo(event))
  }

  ngAfterViewInit() {
    if (!this.popoverEnabled()) return
    this.popover.contentElement = this.element
    this.popover.overlay.setFloatingElement(this.element)
  }

  ngOnDestroy() {
    if (!this.popoverEnabled()) return
    if (this.popover.contentElement === this.element) this.popover.contentElement = null
    this.popover.overlay.setFloatingElement(null)
  }
}
