/**
 * 选择列 / 展开列的框架无关配置：core 只定形状，渲染节点类型（ReactNode、VNode、
 * TemplateRef…）用 TNode 泛型，五框架工厂各自实例化。受控/非受控状态直接走 TanStack
 * 的 state / initialState，这里不放任何与 state 重复的糖。
 */

/** 选择列工厂拿到的行信息（TanStack Row 的子集，够做禁选与文案）。 */
export interface SelectionRowInfo {
  id: string
  index: number
  original: unknown
}

/** 行勾选控件 / 表头全选控件的属性配置。 */
export interface SelectionCheckboxProps {
  /** 覆盖禁选判断。行级默认取 `!row.getCanSelect()`。 */
  disabled?: boolean
  /** 覆盖控件上的无障碍名称；行级默认 `${ariaLabel} ${row.id}`。 */
  label?: string
  /** 控件的原生 `title`，hover 说明为什么禁选。 */
  title?: string
}

/**
 * 选择列配置。通过 useTable 的 `rowSelection` 组传入（自动插入时整体交给工厂），
 * 也可在手动创建 `createSelectionColumn` 时使用。父子联动默认开启
 * （TanStack `enableSubRowSelection` 默认 true），解除联动显式传 false。
 */
export interface TableSelectionColumnConfig<TNode = unknown> {
  id?: string
  /** `checkbox` 渲染勾选框并带表头全选；`radio` 渲染单选且无表头控件。 */
  type?: 'checkbox' | 'radio'
  size?: number
  ariaLabel?: string
  /**
   * 表头不渲染全选，列头留空。逐行禁选（部分行不可选）时全选语义容易误读，
   * 用它可以只保留行内勾选。
   */
  hideSelectAll?: boolean
  /** 自定义表头内容。给了就整体接管表头，`hideSelectAll` 不再参与。 */
  header?: TNode
  /**
   * 逐行配置禁选与文案。禁选样式、`aria-disabled` 由 Checkbox / Radio 自己渲染，
   * 这里只决定 props，不改 TanStack 的选择状态。
   */
  getCheckboxProps?: (row: SelectionRowInfo) => SelectionCheckboxProps | undefined
  /** 表头全选控件的属性配置（禁用全选、hover 说明等）。 */
  getHeaderCheckboxProps?: () => SelectionCheckboxProps | undefined
  /** 自定义勾选列内容。给了就整体替换默认的 Checkbox / Radio。 */
  cell?: (row: SelectionRowInfo, checked: boolean) => TNode | undefined
  /** 列内容水平对齐；走列的 `meta.align`，与数据列同一套规则。 */
  align?: 'start' | 'center' | 'end'
  /**
   * 数据变化后是否保留不在 data 里的选中 key。默认 false：修剪失效 key（服务端分页
   * 场景翻页后上一页的选中会被剪掉，跨页保留选中要显式传 true）。
   */
  preserveSelectedRowKeys?: boolean
}

/**
 * 展开列配置。通过 useTable 的 `expanded` 组传入。展开内容的渲染不在这里——
 * 业务用 subRows 数据 + 自定义渲染完全可控（子表格、任意内容都行），
 * 展开列配置只管列本身与展开行为。
 */
export interface TableExpandColumnConfig<TNode = unknown> {
  id?: string
  size?: number
  ariaLabel?: string
  /** 展开列表头内容；默认留空。 */
  header?: TNode
  /** 点击行任意处切换展开；目标在按钮 / 链接 / 勾选框等交互控件内时不触发。 */
  expandRowByClick?: boolean
  /**
   * UI 层 tree 缩进宽度（px/层）。默认 20：UI 渲染层自动给展开列与第一个数据列按
   * `row.depth` 施加缩进，可展开行在 `expandRowByClick` 开启时自动带 pointer 光标。
   * 传 false 关闭自动缩进（比如要用 Primitive 的 `getTableRowIndentStyle` 自行布点）。
   */
  indent?: number | false
}

/** 递归收集 data 里的全部 row id（与 TanStack 默认 id 规则一致），用于失效 key 修剪。 */
export function collectTableRowIds<TData>(
  rows: readonly TData[] | undefined,
  options: {
    getRowId?: (row: TData, index: number, parent?: { id: string }) => string
    getSubRows?: (row: TData, index: number) => TData[] | undefined
  },
): Set<string> {
  const ids = new Set<string>()
  const walk = (items: readonly TData[] | undefined, parentId: string | undefined) => {
    items?.forEach((row, index) => {
      const id =
        options.getRowId?.(row, index, parentId === undefined ? undefined : { id: parentId }) ??
        (parentId === undefined ? String(index) : `${parentId}.${index}`)
      ids.add(id)
      walk(options.getSubRows?.(row, index), id)
    })
  }
  walk(rows, undefined)
  return ids
}

/** 从受控 `rowSelection` state 里剪掉不在 ids 里的 key，返回新对象；不修改入参。 */
export function pruneRowSelectionState(
  state: Record<string, boolean>,
  ids: Set<string>,
): Record<string, boolean> {
  const next: Record<string, boolean> = {}
  for (const key of Object.keys(state)) {
    if (state[key] && ids.has(key)) next[key] = true
  }
  return next
}

/**
 * `expandRowByClick` 的行点击切换：配置未开、目标在交互控件内或行不可展开时不动，
 * 返回是否真的切换了。event 用结构化类型，兼容各框架的合成事件。
 */
export function toggleRowExpandByClick(
  table: { options: Record<string, unknown> },
  row: {
    getCanExpand: () => boolean
    getIsExpanded: () => boolean
    toggleExpanded: (value?: boolean) => void
  },
  event: { target: EventTarget | null },
): boolean {
  if (table.options.expandRowByClick !== true) return false
  const target = event.target as HTMLElement | null
  if (
    target?.closest(
      'button, a, input, select, textarea, label, [role="checkbox"], [role="radio"], [role="menu"], [role="menuitem"]',
    )
  ) {
    return false
  }
  if (!row.getCanExpand()) return false
  row.toggleExpanded(!row.getIsExpanded())
  return true
}

/** UI 渲染层共用的 tree 缩进计划：锚点列集合与每层缩进像素。 */
export interface TableTreeIndentPlan {
  size: number
  columnIds: Set<string>
}

/**
 * 根据可见叶列算 tree 缩进计划：展开列工厂在列 meta 上写 `treeIndent`（px/层）作锚点，
 * 第一个数据列也作为锚点（层级文本与展开按钮一起右移）。没有锚点列返回 undefined。
 * 供五框架 UI 渲染层共用；Primitive 渲染保持 headless，不读取该计划。
 */
export function getTableTreeIndentPlan(
  leafColumns: readonly {
    id?: string
    columnDef?: { meta?: { treeIndent?: number | false } }
  }[],
): TableTreeIndentPlan | undefined {
  let size: number | undefined
  const columnIds = new Set<string>()
  for (const column of leafColumns) {
    const marker = column.columnDef?.meta?.treeIndent
    if (marker === undefined || marker === false) continue
    columnIds.add(column.id ?? '')
    size = marker
  }
  if (columnIds.size === 0) return undefined
  for (const column of leafColumns) {
    const id = column.id ?? ''
    if (!columnIds.has(id)) {
      columnIds.add(id)
      break
    }
  }
  return { size: size ?? 20, columnIds }
}

/**
 * 缩进单元格的内联样式。base 是单元格自带的水平台边距（与 `getTableRowIndentStyle`
 * 同一默认），depth>0 的行才缩进，锚点列之外调用无效果。
 */
export function getTableCellTreeIndentStyle(
  row: { depth: number },
  plan: TableTreeIndentPlan,
  { base = 12 }: { base?: number } = {},
): { paddingInlineStart: string } | undefined {
  if (row.depth <= 0 || plan.size <= 0) return undefined
  return { paddingInlineStart: `${base + row.depth * plan.size}px` }
}
