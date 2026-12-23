import { cva, type VariantProps } from 'class-variance-authority'
import { selectableItemClassName } from './selectable-item'

export const listboxRootClassName = cva(
  [
    'flex min-w-0 gap-2 outline-none',
    'data-[orientation=vertical]:flex-col data-[orientation=horizontal]:flex-row data-[orientation=horizontal]:flex-wrap',
  ].join(' '),
  {
    variants: {
      variant: {
        default: '',
        grid: 'grid data-[orientation=horizontal]:grid-cols-[repeat(auto-fit,minmax(180px,1fr))]',
        card: [
          '[--listbox-item-background:var(--background)]',
          '[--listbox-item-border-color:var(--border)]',
          '[--listbox-item-radius:var(--radius-md)]',
          '[--listbox-item-min-height:4rem]',
          '[--listbox-item-gap:0.75rem]',
          '[--listbox-item-padding-x:0.75rem]',
          '[--listbox-item-padding-y:0.75rem]',
          '[--listbox-item-selected-border-color:color-mix(in_oklab,var(--primary)_40%,transparent)]',
        ].join(' '),
        transfer: [
          'h-full gap-0 overflow-auto',
          '[--listbox-item-background:transparent]',
          '[--listbox-item-border-color:transparent]',
          '[--listbox-item-radius:0]',
          '[--listbox-item-min-height:0]',
          '[--listbox-item-gap:0.5rem]',
          '[--listbox-item-padding-x:0.5rem]',
          '[--listbox-item-padding-y:0.375rem]',
          '[--listbox-item-selected-background:var(--muted-background)]',
          '[--listbox-item-selected-border-color:transparent]',
        ].join(' '),
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export const listboxGroupClassName = [
  'flex min-w-0 flex-col gap-2',
  'data-[orientation=horizontal]:contents',
].join(' ')

export const listboxGroupLabelClassName = 'px-2 text-sm font-medium leading-5 text-muted-foreground'

/** Map component-private variables onto the shared selectable-item row protocol. */
const listboxItemVariableMap = [
  '[--selectable-item-background:var(--listbox-item-background,transparent)]',
  '[--selectable-item-border-color:var(--listbox-item-border-color,transparent)]',
  '[--selectable-item-radius:var(--listbox-item-radius,var(--radius-md))]',
  '[--selectable-item-gap:var(--listbox-item-gap,0.5rem)]',
  '[--selectable-item-hover-background:var(--listbox-item-hover-background,var(--muted-background))]',
  '[--selectable-item-selected-background:var(--listbox-item-selected-background,color-mix(in_oklab,var(--primary)_5%,transparent))]',
  '[--selectable-item-selected-color:inherit]',
  '[--selectable-item-min-height:var(--listbox-item-min-height,var(--listbox-item-control-height))]',
  '[--selectable-item-padding-x:var(--listbox-item-padding-x,var(--listbox-item-control-padding-x))]',
  '[--selectable-item-padding-y:var(--listbox-item-padding-y,var(--listbox-item-control-padding-y))]',
].join(' ')

export const listboxItemClassName = cva(
  [
    selectableItemClassName,
    listboxItemVariableMap,
    'group/listbox-item',
    'data-[selected=true]:border-[var(--listbox-item-selected-border-color,transparent)]',
    // 勾选模式：勾选状态由 checkbox 表达，不再叠加选中底色/边框/文字色
    'data-[checkable=true]:data-[selected=true]:bg-transparent',
    'data-[checkable=true]:data-[selected=true]:text-inherit',
    'data-[checkable=true]:data-[selected=true]:border-transparent',
  ].join(' '),
  {
    variants: {
      size: {
        md: '[--listbox-item-control-height:2rem] [--listbox-item-control-padding-x:0.5rem] [--listbox-item-control-padding-y:0.375rem]',
        sm: '[--listbox-item-control-height:1.75rem] [--listbox-item-control-padding-x:0.5rem] [--listbox-item-control-padding-y:0.25rem]',
        lg: '[--listbox-item-control-height:2.5rem] [--listbox-item-control-padding-x:0.75rem] [--listbox-item-control-padding-y:0.5rem]',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

/** 条目主内容区：承接任意 FrameworkNode，单行与多行内容都由它承载。 */
export const listboxItemLabelClassName =
  'min-w-0 flex-1 space-y-1 text-sm leading-5 text-foreground'

export const listboxItemIndicatorClassName =
  'inline-flex size-[var(--listbox-indicator-size,1rem)] shrink-0 items-center justify-center text-[var(--listbox-indicator-color,var(--primary))] opacity-0 transition-opacity group-data-[selected=true]/listbox-item:opacity-100 [&_svg]:size-[var(--listbox-indicator-size,1rem)]'

/** 勾选模式的内置全选行：与分组标题同级、弱化的可点击行。 */
export const listboxSelectAllClassName =
  'flex min-h-[var(--listbox-item-control-height,2rem)] cursor-pointer select-none items-center gap-2 px-[var(--listbox-item-control-padding-x,0.5rem)] py-[var(--listbox-item-control-padding-y,0.375rem)] text-sm text-muted-foreground'

export type ListboxRootStyleProps = VariantProps<typeof listboxRootClassName>

export type ListboxItemStyleProps = VariantProps<typeof listboxItemClassName>
