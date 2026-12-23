import { Directive, inject, input, output } from '@angular/core'
import type { ContextMenuOptions } from '@fex-design/core/overlay/context-menu/types'
import type { MenuActivateInfo } from '@fex-design/core/menu/types'
import { MENU_BINDING } from '../menu/context'
import { MenuRoot } from '../menu/menu-root'
import { Popover } from '../popover/popover-root'
import { eventInfo } from '../popover/event-info'
import { POPOVER_BINDING, type PopoverBinding } from '../popover/context'
import { createContextMenu } from './create-context-menu'

@Directive({
  selector: 'div[contextMenuRoot], span[contextMenuRoot], ng-container[contextMenuRoot]',
  standalone: true,
  providers: [
    { provide: MENU_BINDING, useFactory: () => inject(ContextMenuRoot).controller.dom },
    { provide: MenuRoot, useFactory: () => inject(ContextMenuRoot).menuAdapter },
    { provide: Popover, useFactory: () => inject(ContextMenuRoot).popoverAdapter },
    {
      provide: POPOVER_BINDING,
      useFactory: () => {
        const contextMenu = inject(ContextMenuRoot)
        let contentElement: HTMLElement | null = null
        return {
          get overlay() {
            return contextMenu.controller.overlay
          },
          snapshot: () => contextMenu.snapshot().overlay,
          get referenceElement() {
            return contextMenu.referenceElement
          },
          set referenceElement(element: HTMLElement | null) {
            contextMenu.referenceElement = element
          },
          get contentElement() {
            return contentElement
          },
          set contentElement(element: HTMLElement | null) {
            contentElement = element
          },
          syncOptions: () => contextMenu.syncOptions(),
          contextMenu: (event) => contextMenu.openFromTrigger(event),
        } satisfies PopoverBinding
      },
    },
  ],
})
export class ContextMenuRoot {
  private readonly parent = inject(Popover, { optional: true, skipSelf: true })
  readonly open = input<ContextMenuOptions<unknown>['open']>()
  readonly defaultOpen = input<ContextMenuOptions<unknown>['defaultOpen']>()
  readonly popoverProps = input<ContextMenuOptions<unknown>['popoverProps']>()
  readonly menuProps = input<ContextMenuOptions<unknown>['menuProps']>()
  readonly closeOnSelect = input<ContextMenuOptions<unknown>['closeOnSelect']>()
  readonly openChange = output<boolean>()
  readonly activate = output<MenuActivateInfo>()
  referenceElement: HTMLElement | null = null
  readonly binding = createContextMenu(
    () => ({
      open: this.open(),
      defaultOpen: this.defaultOpen(),
      popoverProps: this.popoverProps(),
      menuProps: (() => {
        const menuProps = this.menuProps()
        return {
          ...menuProps,
          onActivate: (info: MenuActivateInfo) => {
            menuProps?.onActivate?.(info)
            this.activate.emit(info)
          },
        }
      })(),
      closeOnSelect: this.closeOnSelect(),
      onOpenChange: (open) => this.openChange.emit(open),
    }),
    () => this.parent?.overlay,
  )

  get controller() {
    return this.binding.controller
  }

  snapshot() {
    return this.binding.snapshot()
  }

  syncOptions() {
    this.binding.syncOptions()
  }

  get menuAdapter() {
    const root = this
    return {
      binding: {
        get dom() {
          return root.controller.dom
        },
        get controller() {
          return root.controller.menu
        },
        snapshot: () => root.binding.menuSnapshot(),
      },
    }
  }

  get popoverAdapter() {
    const root = this
    return {
      get overlay() {
        return root.controller.overlay
      },
      snapshot: () => root.snapshot().overlay,
      syncOptions: () => root.syncOptions(),
      get referenceElement() {
        return root.referenceElement
      },
      set referenceElement(element: HTMLElement | null) {
        root.referenceElement = element
      },
      contentElement: null as HTMLElement | null,
      arrowElement: null as HTMLElement | null,
    }
  }

  openFromTrigger(event: Event, payload?: unknown) {
    const currentTarget = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
    const element = currentTarget ?? this.referenceElement
    if (!element) return
    const pointer = event as MouseEvent
    const rect = element.getBoundingClientRect()
    this.controller.openAt(
      {
        payload,
        element,
        clientX: typeof pointer.clientX === 'number' ? pointer.clientX : rect.left,
        clientY: typeof pointer.clientY === 'number' ? pointer.clientY : rect.bottom,
        event,
      },
      eventInfo(event),
    )
  }
}
