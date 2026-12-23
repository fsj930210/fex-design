import type {
  ColumnDef,
  RowData,
  TableFeatures,
  TableOptions,
  TableOptions_All,
  TableState,
  TableState_All,
} from '@tanstack/table-core'
import { defaultFeatureSet, defaultTableFeatures } from './feature-set'
import type {
  SelectionCheckboxProps,
  SelectionRowInfo,
  TableExpandColumnConfig,
  TableSelectionColumnConfig,
} from './special-column-configs'
import { collectTableRowIds, pruneRowSelectionState } from './special-column-configs'

export type {
  SelectionCheckboxProps,
  SelectionRowInfo,
  TableExpandColumnConfig,
  TableSelectionColumnConfig,
}
export {
  toggleRowExpandByClick,
  getTableTreeIndentPlan,
  getTableCellTreeIndentStyle,
} from './special-column-configs'
export type { TableTreeIndentPlan } from './special-column-configs'
export {
  getVirtualColumnWindow,
  type VirtualColumnWindow,
  type VirtualColumnWindowOptions,
} from './virtual-columns'

/** 列锚点：null = 表格边缘，字符串 = 相对某列。开头/结尾/中间三种情况一种形状。 */
export type SpecialColumnPosition = { before: string | null } | { after: string | null }

/** 选择列 / 展开列 / 行号列共用的自动插入配置。 */
export interface SpecialColumnConfig {
  position?: SpecialColumnPosition
  pinned?: 'start' | 'end'
  width?: number
}

/**
 * 一个 feature 组：组内键名就是 TanStack 原生 option 名，另加两个保留键：
 * state（该 feature 的受控切片）、column（仅选择/展开组接受的特殊列配置）。
 * 选择/展开组还直接接受对应列配置键（工厂选项与 preserveSelectedRowKeys /
 * expandRowByClick 等行为开关），core 会把它们一并交给工厂/渲染层。
 * 组名取 TableState_All 的键，随官方类型自动增减，无手写清单。
 * features/data/columns/state 是实例级 option，不属于任何组，剔除后组内全部可选。
 */
type GroupConfig<
  TFeatures extends TableFeatures,
  TData extends RowData,
  K extends keyof TableState_All,
> = Omit<TableOptions_All<TFeatures, TData>, 'features' | 'data' | 'columns' | 'state'> & {
  state?: TableState_All[K]
  column?: K extends 'rowSelection' | 'expanded' ? SpecialColumnConfig | false : never
} & (K extends 'rowSelection'
  ? { [P in keyof TableSelectionColumnConfig]?: TableSelectionColumnConfig[P] }
  : K extends 'expanded'
    ? { [P in keyof TableExpandColumnConfig]?: TableExpandColumnConfig[P] }
    : unknown)

/**
 * 用户入口：TanStack 原生扁平 option + 按 feature 聚合的组 + 自有顶层项。
 * 用 TableOptions_All 作底——封装预绑了全部 stock feature，任何原生 option 都应可见，
 * 不受调用方 features 泛型是否声明该 feature 影响。
 */
export type UseTableOptions<TFeatures extends TableFeatures, TData extends RowData> = Omit<
  TableOptions_All<TFeatures, TData>,
  'features' | 'state'
> & {
  features?: TFeatures
  state?: Partial<TableState<TFeatures>>
  rowNumber?: { column?: SpecialColumnConfig | false }
} & { [K in keyof TableState_All]?: GroupConfig<TFeatures, TData, K> }

/**
 * 框架提供的特殊列工厂：只负责单元格内容，位置/固定/宽度由 core 统一处理。
 * selection / expand 接收组配置里的列配置（TNode 为框架渲染节点类型）。
 */
export interface TableColumnFactories<
  TFeatures extends TableFeatures,
  TData extends RowData,
  TNode = unknown,
> {
  selection: (config: TableSelectionColumnConfig<TNode>) => ColumnDef<TFeatures, TData>
  expand: (config: TableExpandColumnConfig<TNode>) => ColumnDef<TFeatures, TData>
  rowNumber: () => ColumnDef<TFeatures, TData>
}

/** 组配置里属于列工厂的键（其余行为开关由 core/渲染层消费，不进工厂）。 */
const selectionColumnKeys = new Set([
  'id',
  'type',
  'size',
  'ariaLabel',
  'hideSelectAll',
  'header',
  'getCheckboxProps',
  'getHeaderCheckboxProps',
  'cell',
  'align',
])
const expandColumnKeys = new Set(['id', 'size', 'ariaLabel', 'header', 'indent'])

function pickConfig<T extends object>(group: unknown, keys: Set<string>): T {
  const source = group as Record<string, unknown> | undefined
  const picked: Record<string, unknown> = {}
  if (source) {
    for (const key of keys) {
      if (source[key] !== undefined) picked[key] = source[key]
    }
  }
  return picked as T
}

export interface ResolvedTableOptions<TFeatures extends TableFeatures, TData extends RowData> {
  features: TFeatures
  options: TableOptions<TFeatures, TData>
}

/**
 * 服务端默认：写在每个 feature 自己的默认组里，形状与用户组一模一样。
 * 合并时默认在前、用户在后，同名键（含 manual*: false）用户覆盖。
 */
const defaultGroups: Record<string, Record<string, unknown>> = {
  sorting: { manualSorting: true },
  columnFilters: { manualFiltering: true },
  globalFilter: {},
  pagination: { manualPagination: true },
  rowSelection: {},
  // 展开是本地行 id 集合 + getSubRows，没有服务端语义；TanStack 原生默认 manualExpanding: false，
  // 沿用原生默认，调用方无需为每个客户端树写 manualExpanding: false。真正服务端展开传 true。
  expanded: {},
  grouping: { manualGrouping: true },
  columnOrder: {},
  columnPinning: {},
  rowPinning: {},
  columnVisibility: {},
  columnSizing: {},
  columnResizing: {},
  cellSelection: {},
}

// 三个 TanStack 原生的对象型扁平 option，不是 feature 组；其余对象型 input 一律按组处理。
const flatObjectOptions = new Set(['initialState', 'meta', 'defaultColumn'])

function getColumnId(column: unknown): string | undefined {
  const candidate = column as { id?: unknown; accessorKey?: unknown }
  if (typeof candidate?.id === 'string') return candidate.id
  if (typeof candidate?.accessorKey === 'string') return candidate.accessorKey
  return undefined
}

/** 把特殊列放到锚点位置：before:null 最前、after:null 最后、否则相对锚点列。 */
function placeColumn<TFeatures extends TableFeatures, TData extends RowData>(
  columns: ColumnDef<TFeatures, TData>[],
  column: ColumnDef<TFeatures, TData>,
  position: SpecialColumnPosition | undefined,
): ColumnDef<TFeatures, TData>[] {
  const before = position && 'before' in position
  const anchor = position ? (before ? position.before : position.after) : null
  if (anchor === null || anchor === undefined) {
    return before === false ? [...columns, column] : [column, ...columns]
  }
  const index = columns.findIndex((candidate) => getColumnId(candidate) === anchor)
  if (index < 0) {
    console.warn(`[useTable] 特殊列锚点 "${anchor}" 不存在，回退到最前`)
    return [column, ...columns]
  }
  const next = [...columns]
  next.splice(before ? index : index + 1, 0, column)
  return next
}

interface SpecialColumnInput<TFeatures extends TableFeatures, TData extends RowData> {
  enabled: boolean
  config: SpecialColumnConfig
  create: () => ColumnDef<TFeatures, TData>
}

/**
 * 自动插入选择/展开/行号列：只管有无与位置，内容定制由工厂接收组配置完成。
 * 插入顺序 rowNumber → selection → expand，因每次插最前，最终从左到右是 expand → selection → rowNumber。
 */
function assembleColumns<TFeatures extends TableFeatures, TData extends RowData>(
  columns: ColumnDef<TFeatures, TData>[],
  options: UseTableOptions<TFeatures, TData>,
  factories: TableColumnFactories<TFeatures, TData>,
): { columns: ColumnDef<TFeatures, TData>[]; pinning: { start: string[]; end: string[] } } {
  const readColumn = (group: unknown): SpecialColumnConfig | false | undefined =>
    (group as { column?: SpecialColumnConfig | false } | undefined)?.column
  const selection = readColumn(options.rowSelection)
  const expander = readColumn(options.expanded)
  const rowNumberColumn = options.rowNumber?.column
  const specs: SpecialColumnInput<TFeatures, TData>[] = [
    {
      enabled: rowNumberColumn !== undefined && rowNumberColumn !== false,
      config: rowNumberColumn === false ? {} : (rowNumberColumn ?? {}),
      create: factories.rowNumber,
    },
    {
      enabled: options.rowSelection !== undefined && selection !== false,
      config: selection || {},
      create: () => factories.selection(pickConfig(options.rowSelection, selectionColumnKeys)),
    },
    {
      enabled: options.expanded !== undefined && expander !== false,
      config: expander || {},
      create: () => factories.expand(pickConfig(options.expanded, expandColumnKeys)),
    },
  ]

  const pinning = { start: [] as string[], end: [] as string[] }
  let result = columns
  for (const spec of specs) {
    if (!spec.enabled) continue
    const column = spec.create()
    const columnId = getColumnId(column)
    if (columnId && result.some((candidate) => getColumnId(candidate) === columnId)) continue
    if (spec.config.width !== undefined) (column as { size?: number }).size = spec.config.width
    result = placeColumn(result, column, spec.config.position)
    if (columnId && spec.config.pinned) pinning[spec.config.pinned].push(columnId)
  }
  return { columns: result, pinning }
}

/**
 * useTable 的框架无关部分：摊平默认组、拆受控切片、机械组装特殊列。
 * 五框架只负责把返回的 options 交给自己的 TanStack 适配层并桥接响应式。
 */
export function resolveTableOptions<TFeatures extends TableFeatures, TData extends RowData>(
  options: UseTableOptions<TFeatures, TData>,
  factories: TableColumnFactories<TFeatures, TData>,
): ResolvedTableOptions<TFeatures, TData> {
  const merged: Record<string, unknown> = Object.assign({}, ...Object.values(defaultGroups))
  const stateBag: Record<string, unknown> = {}
  const flat: Record<string, unknown> = {}
  const { features, state, ...input } = options

  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (!value || typeof value !== 'object' || Array.isArray(value) || flatObjectOptions.has(key)) {
      flat[key] = value
      continue
    }
    const { state: slice, ...groupOptions } = value as Record<string, unknown>
    Object.assign(merged, defaultGroups[key] ?? {}, groupOptions)
    if (slice !== undefined) stateBag[key] = slice
  }

  const assembled = assembleColumns(options.columns as ColumnDef<TFeatures, TData>[], options, factories)
  const previousPinning = stateBag.columnPinning as { start: string[]; end: string[] } | undefined
  if (assembled.pinning.start.length || assembled.pinning.end.length) {
    stateBag.columnPinning = {
      start: [...(previousPinning?.start ?? []), ...assembled.pinning.start],
      end: [...(previousPinning?.end ?? []), ...assembled.pinning.end],
    }
  }

  /**
   * preserveSelectedRowKeys 默认 false：把受控 state 里不在当前 data 的 key 剪掉。
   * 服务端分页下 data 只是当前页，翻页后上一页选中会被剪掉；跨页保留选中显式传 true。
   * 未提供任何 rowSelection state 时不注入，保持非受控语义不变。
   */
  // TFeatures 不一定包含 rowSelection feature，受控选中 state 需经 unknown 读取。
  const stateSelection = (
    state as unknown as { rowSelection?: Record<string, boolean> } | undefined
  )?.rowSelection
  const hasSelectionState = stateBag.rowSelection !== undefined || stateSelection !== undefined
  const prunedSelectionState =
    options.rowSelection &&
    options.rowSelection.preserveSelectedRowKeys !== true &&
    hasSelectionState
      ? pruneRowSelectionState(
          {
            ...((stateBag.rowSelection as Record<string, boolean> | undefined) ?? {}),
            ...(stateSelection ?? {}),
          },
          collectTableRowIds(options.data as RowData[] | undefined, {
            getRowId: input.getRowId as never,
            getSubRows: input.getSubRows as never,
          }),
        )
      : undefined

  return {
    features: (features ?? defaultTableFeatures) as TFeatures,
    options: {
      ...merged,
      ...flat,
      state: {
        ...stateBag,
        ...state,
        ...(prunedSelectionState ? { rowSelection: prunedSelectionState } : {}),
      },
      columns: assembled.columns,
    } as unknown as TableOptions<TFeatures, TData>,
  }
}

export { defaultFeatureSet, defaultTableFeatures }
