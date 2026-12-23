import {
  listboxRootClassName,
  type ListboxRootStyleProps,
} from '@fex-design/components-styles/listbox'
import { createListboxController } from '@fex-design/core/selection/create-listbox-controller'
import type {
  ListboxChangeMeta,
  ListboxControllerOptions,
  ListboxOrientation,
} from '@fex-design/core/selection/listbox-types'
import type { SelectionValue } from '@fex-design/core/selection/types'
import { cn } from '@fex-design/utils'
import {
  createUniqueId,
  type JSX,
  type ParentProps,
  splitProps,
} from 'solid-js'
import { createCoreStoreSignal } from '@fex-design/solid/primitives/create-core-store-signal'
import { ListboxContext } from './listbox-context'

export type ListboxRootProps = ParentProps<
  Omit<JSX.HTMLAttributes<HTMLDivElement>, 'onChange'> & {
    value?: SelectionValue | readonly SelectionValue[] | undefined
    defaultValue?: SelectionValue | readonly SelectionValue[] | undefined
    multiple?: boolean | undefined
    /** 是否可选中（"选中"交互：点击/键盘选中）；与 checkable 相互独立、互不隐含。默认 false。 */
    selectable?: boolean | undefined
    /** 勾选模式（"勾选"交互：checkbox 切换、隐含多选、内置全选行）；独立于 selectable，无需同时传 selectable。默认 false。 */
    checkable?: boolean | undefined
    disabled?: boolean | undefined
    orientation?: ListboxOrientation | undefined
    variant?: ListboxRootStyleProps['variant'] | undefined
    onChange?:
      | ((value: SelectionValue | SelectionValue[] | undefined, meta: ListboxChangeMeta) => void)
      | undefined
  }
>

const ROOT_PROPS = [
  'value',
  'defaultValue',
  'multiple',
  'selectable',
  'checkable',
  'disabled',
  'orientation',
  'variant',
  'onChange',
  'class',
  'id',
  'children',
  'onKeyDown',
] as const

export function ListboxRoot(props: ListboxRootProps) {
  const [local, rest] = splitProps(props, ROOT_PROPS)
  const options: ListboxControllerOptions = {
    get value() {
      return local.value
    },
    get defaultValue() {
      return local.defaultValue
    },
    get multiple() {
      return local.multiple
    },
    get selectable() {
      return local.selectable
    },
    get checkable() {
      return local.checkable
    },
    get disabled() {
      return local.disabled
    },
    get onChange() {
      return local.onChange
    },
  }
  const controller = createListboxController(options)
  const snapshot = createCoreStoreSignal(controller)
  const navSnapshot = createCoreStoreSignal(controller.nav)
  const bulkSnapshot = createCoreStoreSignal(controller.bulk)
  const generatedId = createUniqueId()
  const listId = () => local.id ?? `listbox-${generatedId}`
  const orientation = () => local.orientation ?? 'vertical'
  // check 与 select 相互独立：selectable 开启选中交互，checkable 开启勾选交互，
  // 两者任一开启列表即进入可交互形态（role=listbox、键盘导航），都未开启时是纯展示列表。
  const selectable = () => local.selectable === true
  const checkable = () => local.checkable === true
  const interactive = () => selectable() || checkable()

  const activeId = () =>
    interactive() && navSnapshot().enabled && navSnapshot().activeValue !== undefined
      ? `${listId()}-${navSnapshot().activeValue}`
      : undefined

  const handleKeyDown: JSX.EventHandler<HTMLDivElement, KeyboardEvent> = (event) => {
    if (typeof local.onKeyDown === 'function') local.onKeyDown(event)
    if (event.defaultPrevented || !navSnapshot().enabled) return
    if (checkable() && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
      event.preventDefault()
      controller.bulk.toggleAll()
      return
    }
    const horizontal = orientation() === 'horizontal'
    switch (event.key) {
      case 'ArrowDown':
        if (horizontal) return
        event.preventDefault()
        controller.nav.moveActive(1)
        break
      case 'ArrowUp':
        if (horizontal) return
        event.preventDefault()
        controller.nav.moveActive(-1)
        break
      case 'ArrowRight':
        if (!horizontal) return
        event.preventDefault()
        controller.nav.moveActive(1)
        break
      case 'ArrowLeft':
        if (!horizontal) return
        event.preventDefault()
        controller.nav.moveActive(-1)
        break
      case 'Home':
        event.preventDefault()
        controller.nav.moveActiveTo('first')
        break
      case 'End':
        event.preventDefault()
        controller.nav.moveActiveTo('last')
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        controller.nav.selectActive()
        break
    }
  }

  return (
    <ListboxContext.Provider
      value={{
        get orientation() {
          return orientation()
        },
        get disabled() {
          return local.disabled === true
        },
        get selectable() {
          return selectable()
        },
        get checkable() {
          return checkable()
        },
        getSnapshot: () => {
          snapshot()
          return controller.getSnapshot()
        },
        selectItem: controller.selectItem,
        nav: controller.nav,
        getNavSnapshot: () => {
          navSnapshot()
          return controller.nav.getSnapshot()
        },
        bulk: controller.bulk,
        getBulkSnapshot: () => {
          bulkSnapshot()
          return controller.bulk.getSnapshot()
        },
        get listId() {
          return listId()
        },
      }}
    >
      <div
        {...rest}
        id={listId()}
        role={interactive() ? 'listbox' : 'list'}
        tabIndex={interactive() ? (navSnapshot().enabled ? 0 : rest.tabIndex) : undefined}
        aria-activedescendant={activeId()}
        aria-multiselectable={interactive() && snapshot().multiple ? true : undefined}
        aria-orientation={interactive() ? orientation() : undefined}
        data-orientation={orientation()}
        data-slot="listbox"
        data-checkable={checkable() ? 'true' : undefined}
        class={cn(listboxRootClassName({ variant: local.variant }), local.class)}
        onKeyDown={interactive() ? handleKeyDown : (event) => {
          if (typeof local.onKeyDown === 'function') local.onKeyDown(event)
        }}
      >
        {local.children}
      </div>
    </ListboxContext.Provider>
  )
}
