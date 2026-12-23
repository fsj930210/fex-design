import {
  listboxRootClassName,
  type ListboxRootStyleProps,
} from '@fex-design/components-styles/listbox'
import {
  createListboxController,
  type ListboxController,
} from '@fex-design/core/selection/create-listbox-controller'
import type {
  ListboxChangeMeta,
  ListboxControllerOptions,
  ListboxOrientation,
} from '@fex-design/core/selection/listbox-types'
import type { SelectionValue } from '@fex-design/core/selection/types'
import { cn } from '@fex-design/utils'
import { useId, useRef, type ComponentProps, type KeyboardEvent } from 'react'
import { useCoreStore } from '@fex-design/react/hooks/use-core-store'
import { ListboxContext } from './listbox-context'

export type ListboxRootProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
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

export function ListboxRoot({
  value,
  defaultValue,
  multiple,
  selectable,
  checkable = false,
  disabled = false,
  orientation = 'vertical',
  variant,
  onChange,
  className,
  children,
  onKeyDown,
  ...props
}: ListboxRootProps) {
  // check 与 select 相互独立：selectable 开启选中交互，checkable 开启勾选交互，
  // 两者任一开启列表即进入可交互形态（role=listbox、键盘导航），都未开启时是纯展示列表。
  const selectableOn = selectable === true
  const interactive = selectableOn || checkable
  const optionsRef = useRef<ListboxControllerOptions>({})

  Object.assign(optionsRef.current, {
    value,
    defaultValue,
    multiple,
    selectable: selectableOn,
    checkable,
    disabled,
    onChange,
  })

  const controllerRef = useRef<ListboxController | null>(null)
  controllerRef.current ??= createListboxController(optionsRef.current)
  const controller = controllerRef.current
  const snapshot = useCoreStore(controller)
  const navSnapshot = useCoreStore(controller.nav)
  const reactId = useId()
  const listId = props.id ?? `listbox-${reactId.replace(/:/g, '')}`

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || !navSnapshot.enabled) return
    if (checkable && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
      event.preventDefault()
      controller.bulk.toggleAll()
      return
    }
    const horizontal = orientation === 'horizontal'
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

  const activeId =
    interactive &&
    navSnapshot.enabled &&
    navSnapshot.activeValue !== undefined
      ? `${listId}-${navSnapshot.activeValue}`
      : undefined

  return (
    <ListboxContext
      value={{
        orientation,
        disabled,
        selectable: selectableOn,
        checkable,
        getSnapshot: controller.getSnapshot,
        selectItem: controller.selectItem,
        nav: controller.nav,
        getNavSnapshot: controller.nav.getSnapshot,
        bulk: controller.bulk,
        getBulkSnapshot: controller.bulk.getSnapshot,
        listId,
      }}
    >
      <div
        {...props}
        id={listId}
        role={interactive ? 'listbox' : 'list'}
        tabIndex={interactive && navSnapshot.enabled ? 0 : interactive ? props.tabIndex : undefined}
        aria-activedescendant={activeId}
        aria-multiselectable={interactive && snapshot.multiple ? true : undefined}
        aria-orientation={interactive ? orientation : undefined}
        data-orientation={orientation}
        data-slot="listbox"
        data-checkable={checkable ? 'true' : undefined}
        className={cn(listboxRootClassName({ variant }), className)}
        onKeyDown={interactive ? handleKeyDown : onKeyDown}
      >
        {children}
      </div>
    </ListboxContext>
  )
}
