import type { CellData, Column, RowData, TableFeatures } from '@tanstack/table-core'
import { FunnelIcon } from '../../icons/funnel'
import { cn } from '@fex-design/utils'
import { Show, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { InputControl, InputRoot } from '../input'
import { Popover, PopoverContent, PopoverPortal, PopoverTrigger } from '../popover'
import { SelectContent, SelectRoot } from '../select'
import { isColumnFilterActive } from './helpers/table-filter-state'

export type TableColumnFilterType = 'radio-select' | 'checkbox-select' | 'input' | 'custom'

export interface TableColumnFilterOption {
  value: string | number
  label: JSX.Element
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
  filterIcon?: JSX.Element
  options?: readonly TableColumnFilterOption[]
  popup?: (props: TableColumnFilterPopupProps<TFeatures>) => JSX.Element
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
  trigger?: string | undefined
  content?: string | undefined
  input?: string | undefined
  list?: string | undefined
}

export interface TableColumnFilterPanelStyles {
  trigger?: JSX.CSSProperties | undefined
  content?: JSX.CSSProperties | undefined
  input?: JSX.CSSProperties | undefined
  list?: JSX.CSSProperties | undefined
}

export interface TableColumnFilterPanelProps<TFeatures extends TableFeatures> {
  column: Column<TFeatures, any>
  trigger?: JSX.Element
  classNames?: TableColumnFilterPanelClassNames | undefined
  styles?: TableColumnFilterPanelStyles | undefined
  placement?: 'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight' | undefined
}

export function TableColumnFilterPanel<TFeatures extends TableFeatures>(
  props: TableColumnFilterPanelProps<TFeatures>,
) {
  const [local] = splitProps(props, ['column', 'trigger', 'classNames', 'styles', 'placement'])
  const api = () => local.column as Column<TFeatures, any> & Record<string, any>
  const meta = () =>
    (local.column.columnDef as any).meta?.filter as TableColumnFilterMeta<TFeatures> | undefined
  const activeValue = () => api().getFilterValue?.()
  const value = () => (activeValue() === undefined ? meta()?.defaultValue : activeValue())
  const active = () => isColumnFilterActive(activeValue())
  const onChange = (nextValue: unknown) =>
    api().setFilterValue?.(isColumnFilterActive(nextValue) ? nextValue : undefined)

  return (
    <Show when={meta() !== undefined && api().getCanFilter?.()}>
      <Popover placement={local.placement ?? 'bottomLeft'}>
        {(state) => (
          <>
            <PopoverTrigger>
              {(slot) => (
                <Button
                  {...slot.props}
                  ref={slot.ref}
                  type="button"
                  variant="text"
                  aria-label={active() ? 'Filter column (active)' : 'Filter column'}
                  data-active={active() || undefined}
                  class={cn(
                    'inline-grid size-7 place-items-center rounded hover:bg-muted-background data-[active=true]:text-primary',
                    local.classNames?.trigger,
                  )}
                  style={local.styles?.trigger}
                >
                  {local.trigger ?? meta()?.filterIcon ?? <DefaultFilterIcon active={active()} />}
                </Button>
              )}
            </PopoverTrigger>
            {/* Portalled: `TableRoot` scrolls inside `overflow: auto`, so an in-place popover is clipped at
                the first row and its coordinates resolve against the wrong offset parent. */}
            <PopoverPortal>
              <PopoverContent
                class={cn('min-w-52', local.classNames?.content)}
                style={local.styles?.content}
              >
                {renderFilterContent(
                  meta()!,
                  local.column,
                  value,
                  (nextValue) => {
                    onChange(nextValue)
                    // 单选一次即定，选完收起；多选与输入保持打开。
                    if (meta()!.type === 'radio-select') state.close()
                  },
                  state.close,
                  local.classNames,
                  local.styles,
                )}
              </PopoverContent>
            </PopoverPortal>
          </>
        )}
      </Popover>
    </Show>
  )
}

/**
 * Default funnel glyph for a filter control. Used by the standalone `TableColumnFilterTrigger`
 * to paint the same state as the panel's built-in trigger.
 *
 * A filtered column has to read at a glance, but this theme's `primary` is a neutral ink
 * (`oklch(0.205 0 0)`) that is nearly identical to `foreground`, so tinting the stroke alone is
 * invisible. What reads instantly - in both themes - is the same funnel silhouette filled in, which
 * keeps the header plain (no filled chip behind a 28px icon) while making the state unmistakable.
 */
export function DefaultFilterIcon(props: { active: boolean }) {
  return (
    <FunnelIcon class={cn('size-3.5', props.active && 'fill-current')} aria-hidden="true" />
  )
}

function renderFilterContent<TFeatures extends TableFeatures>(
  meta: TableColumnFilterMeta<TFeatures>,
  column: Column<TFeatures, any>,
  value: () => unknown,
  onChange: (value: unknown) => void,
  close: () => void,
  classNames?: TableColumnFilterPanelClassNames,
  styles?: TableColumnFilterPanelStyles,
): JSX.Element {
  if (meta.type === 'custom') {
    return meta.popup?.({ column, value: value(), onChange, close, meta }) ?? null
  }

  if (meta.type === 'input') {
    return (
      <InputRoot
        value={String(value() ?? '')}
        onChange={(nextValue) => onChange(nextValue)}
        class={classNames?.input}
        style={styles?.input}
      >
        <InputControl
          aria-label="Filter value"
          placeholder="Filter"
          onKeyDown={(event) => {
            // Enter confirms the live filter and dismisses the popup; IME composition must not.
            if (event.key !== 'Enter' || event.isComposing) return
            event.preventDefault()
            close()
          }}
        />
      </InputRoot>
    )
  }

  const options = meta.options ?? []
  const multiple = meta.type === 'checkbox-select'
  const selectedValues = () => {
    const current = value()
    if (!multiple) return current
    return Array.isArray(current) ? current : current === undefined ? [] : [current]
  }

  return (
    <SelectRoot
      popover={false}
      multiple={multiple}
      options={options as any}
      value={selectedValues() as any}
      onChange={(nextValue) => onChange(nextValue)}
    >
      <SelectContent
        class="min-w-0 max-h-none z-auto rounded-none border-0 bg-transparent p-0 shadow-none"
        listProps={{
          class: cn('max-h-none p-0', classNames?.list),
          style: styles?.list,
        }}
        optionRender={(option) => {
          const raw = options.find((item) => item.value === option.value)
          return raw?.label ?? option.label
        }}
      />
    </SelectRoot>
  )
}
