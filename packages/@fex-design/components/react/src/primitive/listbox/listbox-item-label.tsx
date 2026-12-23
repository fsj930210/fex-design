import { listboxItemLabelClassName } from '@fex-design/components-styles/listbox'
import { cn } from '@fex-design/utils'
import type { ComponentProps } from 'react'
import { useListboxContext } from './listbox-context'

/**
 * 条目的主内容区，承接任意 ReactNode。
 * 与 ListboxItemIndicator 同款：只校验上下文、写 data-slot、套默认样式类，
 * 自身不读也不缓存选中状态，状态样式由父级 ListboxItem 的 data-* 驱动。
 */
export function ListboxItemLabel({ className, children, ...props }: ComponentProps<'span'>) {
  useListboxContext('ListboxItemLabel')

  return (
    <span
      {...props}
      data-slot="listbox-item-label"
      className={cn(listboxItemLabelClassName, className)}
    >
      {children}
    </span>
  )
}
