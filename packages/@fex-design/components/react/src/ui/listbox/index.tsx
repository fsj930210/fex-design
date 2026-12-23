import type {
  ListboxFieldNames,
  ListboxGroupInput,
} from '@fex-design/core/selection/normalize-options'
import type {
  ListboxChangeMeta,
  ListboxOrientation,
  ListboxVirtualOptions,
} from '@fex-design/core/selection/listbox-types'
import type { SelectionValue } from '@fex-design/core/selection/types'
import { cn } from '@fex-design/utils'
import type { ComponentProps, ReactNode } from 'react'
import { ListboxRoot } from '@fex-design/react/primitive/listbox'
import { ListboxItems } from './listbox-items'
import type {
  ListboxClassNames,
  ListboxOption,
  ListboxOptionState,
  ListboxStyles,
} from './types'

export interface ListboxProps<TItem extends object = ListboxOption>
  extends Omit<ComponentProps<'div'>, 'children' | 'defaultValue' | 'onChange'> {
  /** 选项数据，必填。支持嵌套 options 分组或平铺 group 字段。 */
  options: readonly (TItem | ListboxGroupInput<TItem>)[]
  /** 字段映射，默认 value:'value'、label:'label'。 */
  fieldNames?: ListboxFieldNames<TItem>
  value?: SelectionValue | SelectionValue[] | undefined
  defaultValue?: SelectionValue | SelectionValue[] | undefined
  multiple?: boolean | undefined
  /** 是否可选中（"选中"交互：点击/键盘选中）；与 checkable 相互独立、互不隐含。默认 false。 */
  selectable?: boolean | undefined
  /** 勾选模式（"勾选"交互：checkbox 切换、隐含多选，内置全选行）；独立于 selectable，无需同时传 selectable。默认 false。 */
  checkable?: boolean | undefined
  /** checkable 时是否渲染内置全选行；默认 true。 */
  showSelectAll?: boolean | undefined
  disabled?: boolean | undefined
  orientation?: ListboxOrientation | undefined
  variant?: 'default' | 'card' | undefined
  /** 虚拟滚动配置，itemHeight 为每行固定高度，overscan 为视窗外预渲染行数。 */
  virtual?: ListboxVirtualOptions | undefined
  onChange?:
    | ((value: SelectionValue | SelectionValue[] | undefined, meta: ListboxChangeMeta) => void)
    | undefined
  classNames?: ListboxClassNames | undefined
  styles?: ListboxStyles | undefined
  labelRender?: ((item: TItem, state: ListboxOptionState) => ReactNode) | undefined
  /** 默认 true（内置 CheckIcon）；false 移除；对象形式提供自定义标记内容。 */
  indicator?: boolean | { render: (item: TItem, state: ListboxOptionState) => ReactNode }
}

/**
 * Listbox UI 是单个数据驱动组件：只把 options 映射到 Primitive 部件，
 * 不复刻 DOM 与 ARIA，也不持有第二套选中状态。
 */
export function Listbox<TItem extends object = ListboxOption>({
  options,
  fieldNames,
  variant = 'default',
  virtual,
  showSelectAll,
  className,
  style,
  classNames,
  styles,
  labelRender,
  indicator,
  ...props
}: ListboxProps<TItem>) {
  const resolvedFieldNames = (fieldNames ?? { value: 'value', label: 'label' }) as ListboxFieldNames<TItem>

  return (
    <ListboxRoot
      {...props}
      variant={variant}
      className={cn(classNames?.root, className)}
      style={{ ...styles?.root, ...style }}
    >
      <ListboxItems
        options={options}
        fieldNames={resolvedFieldNames}
        virtual={virtual}
        showSelectAll={showSelectAll}
        classNames={classNames}
        styles={styles}
        labelRender={labelRender}
        indicator={indicator}
      />
    </ListboxRoot>
  )
}

export type {
  ListboxChangeMeta,
  ListboxCheckState,
  ListboxFieldNames,
  ListboxOption,
  ListboxOptionState,
  ListboxOrientation,
  ListboxVirtualOptions,
  ListboxClassNames,
  ListboxStyles,
  SelectionValue,
} from './types'
