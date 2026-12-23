import type { CellData, Column, RowData, TableFeatures } from '@tanstack/react-table'
import { FunnelIcon } from '@fex-design/react/icons/funnel'
import { cn } from '@fex-design/utils'
import type { CSSProperties, ReactNode } from 'react'
import { Button } from '../button'
import { InputControl, InputRoot } from '../input'
import { Popover, PopoverContent, PopoverPortal, PopoverTrigger } from '../popover'
import { SelectContent, SelectItem, SelectRoot } from '../select'
import { isColumnFilterActive } from './helpers/table-filter-state'

export type TableColumnFilterType = 'radio-select' | 'checkbox-select' | 'input' | 'custom'

export interface TableColumnFilterOption {
  value: string | number
  label: ReactNode
  disabled?: boolean
}

export interface TableColumnFilterPopupProps<TFeatures extends TableFeatures> {
  column: Column<TFeatures, any>
  value: unknown
  onChange: (value: unknown) => void
  /** 主动收起筛选浮层；自定义面板操作完成后可调用。 */
  close: () => void
  meta: TableColumnFilterMeta<TFeatures>
}

export interface TableColumnFilterMeta<TFeatures extends TableFeatures = TableFeatures> {
  type: TableColumnFilterType
  queryKey?: string
  defaultValue?: unknown
  filterIcon?: ReactNode
  options?: readonly TableColumnFilterOption[]
  popup?: (props: TableColumnFilterPopupProps<TFeatures>) => ReactNode
}

declare module '@tanstack/table-core' {
  interface ColumnMeta<
    TFeatures extends TableFeatures,
    TData extends RowData,
    TValue extends CellData = CellData,
  > {
    filter?: TableColumnFilterMeta<TFeatures>
  }
}

/** 每个部位 className 与 style 成对提供，样式全部可覆盖。 */
export interface TableColumnFilterPanelClassNames {
  trigger?: string
  content?: string
  input?: string
  list?: string
}

export interface TableColumnFilterPanelStyles {
  trigger?: CSSProperties
  content?: CSSProperties
  input?: CSSProperties
  list?: CSSProperties
}

export interface TableColumnFilterPanelProps<TFeatures extends TableFeatures> {
  column: Column<TFeatures, any>
  trigger?: ReactNode
  classNames?: TableColumnFilterPanelClassNames
  styles?: TableColumnFilterPanelStyles
  placement?: 'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight'
}

export function TableColumnFilterPanel<TFeatures extends TableFeatures>({
  column,
  trigger,
  classNames,
  styles,
  placement = 'bottomLeft',
}: TableColumnFilterPanelProps<TFeatures>) {
  const api = column as Column<TFeatures, any> & Record<string, any>
  const meta = (column.columnDef as any).meta?.filter as
    | TableColumnFilterMeta<TFeatures>
    | undefined
  if (!meta || !api.getCanFilter?.()) return null

  const activeValue = api.getFilterValue?.()
  const value = activeValue === undefined ? meta.defaultValue : activeValue
  const active = isColumnFilterActive(activeValue)
  const onChange = (nextValue: unknown) =>
    api.setFilterValue?.(isColumnFilterActive(nextValue) ? nextValue : undefined)

  return (
    <Popover placement={placement}>
      {(state) => (
        <>
          <PopoverTrigger>
            {(props) => (
              <Button
                {...(props as any)}
                type="button"
                variant="text"
                aria-label={active ? 'Filter column (active)' : 'Filter column'}
                data-active={active || undefined}
                className={cn(
                  'inline-grid size-7 place-items-center rounded hover:bg-muted-background data-[active=true]:text-primary',
                  classNames?.trigger,
                )}
                style={styles?.trigger}
              >
                {trigger ?? meta.filterIcon ?? <DefaultFilterIcon active={active} />}
              </Button>
            )}
          </PopoverTrigger>
          {/* Portalled: `TableRoot` scrolls inside `overflow: auto`, so an in-place popover is clipped at
              the first row and its coordinates resolve against the wrong offset parent. */}
          <PopoverPortal>
            <PopoverContent
              className={cn('min-w-52', classNames?.content)}
              style={styles?.content}
            >
              {renderFilterContent(
                meta,
                column,
                value,
                (nextValue) => {
                  onChange(nextValue)
                  // 单选一次即定，选完收起；多选与输入保持打开。
                  if (meta.type === 'radio-select') state.close()
                },
                state.close,
                classNames,
                styles,
              )}
            </PopoverContent>
          </PopoverPortal>
        </>
      )}
    </Popover>
  )
}

/**
 * Default funnel glyph for a filter control. Exported so the standalone `TableColumnFilterTrigger`
 * paints the same state as the panel's built-in trigger.
 *
 * A filtered column has to read at a glance, but this theme's `primary` is a neutral ink
 * (`oklch(0.205 0 0)`) that is nearly identical to `foreground`, so tinting the stroke alone is
 * invisible. What reads instantly - in both themes - is the same funnel silhouette filled in, which
 * keeps the header plain (no filled chip behind a 28px icon) while making the state unmistakable.
 */
export function DefaultFilterIcon({ active }: { active: boolean }) {
  return <FunnelIcon className={cn('size-3.5', active && 'fill-current')} aria-hidden="true" />
}

function renderFilterContent<TFeatures extends TableFeatures>(
  meta: TableColumnFilterMeta<TFeatures>,
  column: Column<TFeatures, any>,
  value: unknown,
  onChange: (value: unknown) => void,
  close: () => void,
  classNames?: TableColumnFilterPanelClassNames,
  styles?: TableColumnFilterPanelStyles,
) {
  if (meta.type === 'custom') {
    return meta.popup?.({ column, value, onChange, close, meta }) ?? null
  }

  if (meta.type === 'input') {
    return (
      <InputRoot
        value={String(value ?? '')}
        onChange={(nextValue) => onChange(nextValue)}
        className={classNames?.input}
        style={styles?.input}
      >
        <InputControl
          aria-label="Filter value"
          placeholder="Filter"
          onKeyDown={(event) => {
            // Enter confirms the live filter and dismisses the popup; IME composition must not.
            if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
            event.preventDefault()
            close()
          }}
        />
      </InputRoot>
    )
  }

  const options = meta.options ?? []
  const multiple = meta.type === 'checkbox-select'
  const selectedValues = multiple
    ? Array.isArray(value)
      ? value
      : value === undefined
        ? []
        : [value]
    : value

  return (
    <SelectRoot
      popover={false}
      multiple={multiple}
      options={options as any}
      value={selectedValues as any}
      onChange={(nextValue) => onChange(nextValue)}
    >
      <SelectContent
        className="min-w-0 max-h-none z-auto rounded-none border-0 bg-transparent p-0 shadow-none"
        listProps={{
          className: cn('max-h-none p-0', classNames?.list),
          style: styles?.list,
        }}
      >
        {options.map((option) => (
          <SelectItem
            key={String(option.value)}
            value={option.value}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </SelectRoot>
  )
}
