export type TableCrossZoneMode = 'insert' | 'swap'
export type TableRowZone = 'top' | 'center' | 'bottom'

export interface TableRowDndMeta {
  id: string
  parentId?: string | undefined
  depth: number
  zone: TableRowZone
}

export interface TableRowOrderPolicy {
  allowCrossParent?: boolean | undefined
  allowCrossLevel?: boolean | undefined
  allowPinnedCrossing?: boolean | undefined
  activeId?: string | null | undefined
  overId?: string | null | undefined
}

export interface DndRowLike {
  id: string
  children?: DndRowLike[] | undefined
}

export type RowZoneMap = Record<string, TableRowZone>

/**
 * 展平成带 parent / depth / zone 的约束元信息。子行继承父行的固定区。
 * 初始固定区由 topIds / bottomIds 指定，之后由调用方的 zone state 决定。
 */
export function collectRowMeta(
  rows: readonly DndRowLike[],
  topIds: readonly string[],
  bottomIds: readonly string[],
  depth = 0,
  parentId: string | undefined = undefined,
  inheritedZone: TableRowZone = 'center',
  all: TableRowDndMeta[] = [],
): TableRowDndMeta[] {
  for (const row of rows) {
    const zone: TableRowZone =
      inheritedZone !== 'center'
        ? inheritedZone
        : topIds.includes(row.id)
          ? 'top'
          : bottomIds.includes(row.id)
            ? 'bottom'
            : 'center'
    all.push({ id: row.id, parentId, depth, zone })
    if (row.children) {
      collectRowMeta(row.children, topIds, bottomIds, depth + 1, row.id, zone, all)
    }
  }
  return all
}

/** 按 zone 分成 top → center → bottom，Sortable 的几何判定必须用同一顺序。 */
export function flattenByBands(roots: readonly DndRowLike[], zones: RowZoneMap): string[] {
  const flat: string[] = []
  const visit = (rows: readonly DndRowLike[]) => {
    for (const row of rows) {
      flat.push(row.id)
      if (row.children) visit(row.children)
    }
  }
  visit(roots)
  return [
    ...flat.filter((id) => zones[id] === 'top'),
    ...flat.filter((id) => zones[id] === 'center'),
    ...flat.filter((id) => zones[id] === 'bottom'),
  ]
}

export function rowPinningFrom(order: readonly string[], zones: RowZoneMap) {
  return {
    top: order.filter((id) => zones[id] === 'top'),
    bottom: order.filter((id) => zones[id] === 'bottom'),
  }
}

function collectSubtree(rows: readonly DndRowLike[], rootId: string): string[] {
  const result: string[] = []
  const collect = (node: DndRowLike) => {
    result.push(node.id)
    node.children?.forEach(collect)
  }
  const find = (list: readonly DndRowLike[]): boolean => {
    for (const row of list) {
      if (row.id === rootId) {
        collect(row)
        return true
      }
      if (row.children && find(row.children)) return true
    }
    return false
  }
  find(rows)
  return result
}

/**
 * 落点跨区时的归属更新：active 连同子行一起改区，否则子行会留在原 band。
 * - `insert`：只有 active 子树改为 over 所在区；
 * - `swap`：over 子树改回 active 原区，两者互换。
 * 同区时返回原对象，方便调用方按引用判断是否有变化。
 */
export function zonesAfterDrop(
  zones: RowZoneMap,
  activeId: string,
  overId: string,
  rows: readonly DndRowLike[],
  mode: TableCrossZoneMode = 'insert',
): RowZoneMap {
  const from = zones[activeId]
  const to = zones[overId]
  if (!from || !to || from === to) return zones
  const next = { ...zones }
  for (const id of collectSubtree(rows, activeId)) next[id] = to
  if (mode === 'swap') {
    for (const id of collectSubtree(rows, overId)) next[id] = from
  }
  return next
}

/** 子行固定区永远跟所属顶层根行一致；重组父子关系后用它收敛 zone 表。 */
export function syncTreeZones<T extends DndRowLike>(rows: readonly T[], zones: RowZoneMap): RowZoneMap {
  const next: RowZoneMap = {}
  const visit = (list: readonly T[], zone: TableRowZone) => {
    for (const row of list) {
      next[row.id] = zone
      if (row.children) visit(row.children as T[], zone)
    }
  }
  for (const row of rows) visit([row], zones[row.id] ?? 'center')
  return next
}

/** 按当前树与固定区归属生成行元信息；父子关系或固定区变化后必须重新计算。 */
export function collectRowMetas(
  rows: readonly DndRowLike[],
  zones: RowZoneMap,
  depth = 0,
  parentId: string | undefined = undefined,
  inheritedZone: TableRowZone = 'center',
  all: TableRowDndMeta[] = [],
): TableRowDndMeta[] {
  for (const row of rows) {
    const zone = inheritedZone !== 'center' ? inheritedZone : (zones[row.id] ?? 'center')
    all.push({ id: row.id, parentId, depth, zone })
    if (row.children) {
      collectRowMetas(row.children, zones, depth + 1, row.id, zone, all)
    }
  }
  return all
}

/**
 * 行落点约束（示例自己的业务策略，不是组件能力）。
 * 默认全部放开；勾选限制时传对应的 allowXxx: false。
 */
export function canReorderRows(
  metas: readonly TableRowDndMeta[],
  {
    allowCrossParent = true,
    allowCrossLevel = true,
    allowPinnedCrossing = true,
    activeId,
    overId,
  }: TableRowOrderPolicy = {},
) {
  const byId = new Map(metas.map((meta) => [meta.id, meta]))
  const active = activeId ? byId.get(activeId) : undefined
  const over = overId ? byId.get(overId) : undefined
  if (active && over) {
    // 不能把行拖进自己的子树，否则会成环。
    let ancestor = over.parentId
    while (ancestor) {
      if (ancestor === active.id) return false
      ancestor = byId.get(ancestor)?.parentId
    }
  }
  const sameParent = allowCrossParent || !active || !over || active.parentId === over.parentId
  const sameLevel = allowCrossLevel || !active || !over || active.depth === over.depth
  const samePin = allowPinnedCrossing || !active || !over || active.zone === over.zone
  return sameParent && sameLevel && samePin
}

export interface RowDropOptions {
  allowCrossParent?: boolean | undefined
  allowCrossLevel?: boolean | undefined
  activeId?: string | null | undefined
  overId?: string | null | undefined
}

/**
 * 按预览顺序重组树（示例自己的业务数据更新）。
 * - 不勾「限制跨父级」：可切换父节点；仍勾「限制跨层级」时保持同一深度，只换父节点。
 * - 两者都不勾：拖到某行下方（预览顺序排在它后面）成为它的第一个子行；拖到某行上方成为同级行。
 */
export function applyRowDrop<T extends DndRowLike>(
  roots: readonly T[],
  order: readonly string[],
  {
    allowCrossParent = true,
    allowCrossLevel = true,
    activeId = null,
    overId = null,
  }: RowDropOptions = {},
): T[] {
  const byId = new Map<
    string,
    { row: T; parentId: string | undefined; depth: number; children: T[] }
  >()
  const orderIndex = new Map<string, number>()
  order.forEach((id, index) => orderIndex.set(id, index))

  const indexNode = (rows: readonly T[], parentId: string | undefined, depth: number) => {
    for (const row of rows) {
      const children = (row.children ?? []) as T[]
      byId.set(row.id, { row, parentId, depth, children })
      indexNode(children, row.id, depth + 1)
    }
  }
  indexNode(roots, undefined, 0)

  const active = activeId ? byId.get(activeId) : undefined
  const over = overId ? byId.get(overId) : undefined
  const isDescendant = (id: string, ancestorId: string) => {
    let parentId = byId.get(id)?.parentId
    while (parentId) {
      if (parentId === ancestorId) return true
      parentId = byId.get(parentId)?.parentId
    }
    return false
  }

  const sortSiblings = (nodes: readonly T[]): T[] => {
    const rank = (id: string) => orderIndex.get(id) ?? Number.MAX_SAFE_INTEGER
    return [...nodes]
      .sort((a, b) => rank(a.id) - rank(b.id))
      .map((node) => {
        if (!node.children) return node
        return { ...node, children: sortSiblings(node.children as T[]) } as T
      })
  }

  if (!active || !over || activeId === overId || !orderIndex.has(activeId!) || isDescendant(overId!, activeId!)) {
    return sortSiblings(roots)
  }

  const activeAfterOver = (orderIndex.get(activeId!) ?? 0) > (orderIndex.get(overId!) ?? 0)
  let targetParentId: string | undefined
  if (!allowCrossParent) {
    targetParentId = active.parentId
  } else if (!allowCrossLevel) {
    targetParentId = over.parentId
  } else {
    targetParentId = activeAfterOver ? overId! : over.parentId
  }
  if (targetParentId === activeId || (targetParentId && isDescendant(targetParentId, activeId!))) {
    targetParentId = over.parentId
  }

  const sortIds = (ids: string[]) =>
    ids.sort(
      (a, b) =>
        (orderIndex.get(a) ?? Number.MAX_SAFE_INTEGER) -
        (orderIndex.get(b) ?? Number.MAX_SAFE_INTEGER),
    )

  const build = (nodes: readonly T[], parentId: string | undefined): T[] => {
    const ids = nodes.filter((node) => node.id !== activeId).map((node) => node.id)
    if (targetParentId === parentId) ids.push(activeId!)
    return sortIds(ids).map((id) => {
      const node = byId.get(id)!
      const children = build(node.children, id)
      if (node.children.length === 0 && children.length === 0) return node.row
      return { ...node.row, children: children.length > 0 ? children : undefined } as T
    })
  }
  return build(roots, undefined)
}

export const ROW_DND_HINT =
  '上方开关是示例里的落点限制（默认全不勾、自由拖拽），不是组件内置能力：不勾「限制跨父级」可拖成其他行的子行或同级行；不勾「限制跨层级」可跨缩进层级；不勾「限制跨越固定区」可跨固定区。'

/**
 * 行拖拽浮层对齐到 active 行当前占位槽（示例辅助）。
 * 浮层按指针位置悬浮时，占位行与浮层会上下错开半行，视觉上像多出一条空白行；
 * 对齐到占位行后浮层正好盖住原槽位，其余行由 FLIP 让位。
 */
export function snapOverlayToRow(element: HTMLElement, rowId: string) {
  const candidates = document.querySelectorAll<HTMLElement>('[data-sortable-id]')
  let row: HTMLElement | null = null
  for (const candidate of candidates) {
    if (candidate.getAttribute('data-sortable-id') !== rowId) continue
    if (candidate.closest('[data-slot="table-row-drag-overlay"]')) continue
    row = candidate
    break
  }
  if (!row) return
  const rect = row.getBoundingClientRect()
  element.style.top = `${rect.top}px`
  element.style.left = `${rect.left}px`
  element.style.width = `${rect.width}px`
  element.style.height = `${rect.height}px`
  element.style.transform = 'none'
}
