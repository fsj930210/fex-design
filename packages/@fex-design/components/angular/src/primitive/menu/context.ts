import { InjectionToken } from '@angular/core'
import type { MenuBranch, MenuDomBinding } from '@fex-design/core/menu/dom-types'
export const MENU_LEVEL = new InjectionToken<MenuBranch | undefined>('MenuLevel')
export const MENU_BINDING = new InjectionToken<MenuDomBinding>('MenuBinding')
