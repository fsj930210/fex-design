import { defaultTableFeatures } from '@fex-design/react/ui/table'
import type { ColumnDef } from '@fex-design/react/ui/table'
import type { TablePerson } from './_table-example-utils'

type DndPerson = TablePerson & { email: string; level: string }

export const people: DndPerson[] = [
  {
    id: 'p-01',
    name: 'Ada Lovelace',
    department: 'Engineering',
    status: 'active',
    progress: 92,
    email: 'ada@acme.io',
    level: 'Senior',
  },
  {
    id: 'p-02',
    name: 'Grace Hopper',
    department: 'Platform',
    status: 'active',
    progress: 84,
    email: 'grace@acme.io',
    level: 'Staff',
  },
  {
    id: 'p-03',
    name: 'Alan Turing',
    department: 'Research',
    status: 'paused',
    progress: 48,
    email: 'alan@acme.io',
    level: 'Principal',
  },
  {
    id: 'p-04',
    name: 'Katherine Johnson',
    department: 'Analytics',
    status: 'invited',
    progress: 24,
    email: 'katherine@acme.io',
    level: 'Lead',
  },
]

// identity 的 name 固定左侧、department 留在中间（组头在两段各画一次）；
// metrics 整组固定右侧；status 是独立列，可在中间自由移动。
export const columns: ColumnDef<typeof defaultTableFeatures, DndPerson>[] = [
  {
    id: 'identity',
    header: 'Identity',
    columns: [
      { accessorKey: 'name', header: 'Name', size: 180 },
      { accessorKey: 'department', header: 'Department', size: 160 },
    ],
  },
  { accessorKey: 'status', header: 'Status', size: 120 },
  { accessorKey: 'email', header: 'Email', size: 200 },
  {
    id: 'metrics',
    header: 'Metrics',
    columns: [
      { accessorKey: 'progress', header: 'Progress', size: 120 },
      { accessorKey: 'level', header: 'Level', size: 110 },
    ],
  },
]

// 元信息按真实渲染顺序 start → center → end 排列。
export type TableCrossZoneMode = 'insert' | 'swap'
export type TableColumnZone = 'start' | 'center' | 'end'

export interface TableColumnDndMeta {
  id: string
  /** 顶层分组 id：同一分组的叶列必须相邻。 */
  groupId: string
  zone: TableColumnZone
}

export interface TableColumnDndPolicy {
  allowPinnedCrossing?: boolean | undefined
  allowGroupSplitting?: boolean | undefined
  /** 已提交顺序作为分区基准，避免拖拽中分区跟着候选顺序漂移。 */
  sourceOrder?: readonly string[] | undefined
}

/** 列落点约束（示例自己的业务策略，不是组件能力）。默认零限制。 */
export function canReorderColumnIds(
  order: readonly string[],
  metas: readonly TableColumnDndMeta[],
  {
    allowPinnedCrossing = true,
    allowGroupSplitting = true,
    sourceOrder,
  }: TableColumnDndPolicy = {},
) {
  const byId = new Map(metas.map((meta) => [meta.id, meta]))
  if (order.length !== metas.length || order.some((id) => !byId.has(id))) return false

  if (!allowPinnedCrossing) {
    const base = sourceOrder ?? metas.map((meta) => meta.id)
    if (base.length !== order.length) return false
    const originalZones = base.map((id) => byId.get(id)!.zone)
    const nextZones = order.map((id) => byId.get(id)!.zone)
    if (originalZones.some((zone, index) => zone !== nextZones[index])) return false
  }

  if (!allowGroupSplitting) {
    const groups = new Map<string, string[]>()
    for (const meta of metas) {
      const group = groups.get(meta.groupId) ?? []
      group.push(meta.id)
      groups.set(meta.groupId, group)
    }
    for (const ids of groups.values()) {
      if (ids.length < 2) continue
      const positions = ids.map((id) => order.indexOf(id))
      const first = Math.min(...positions)
      const last = Math.max(...positions)
      // 组内列必须占满一个连续区间，且区间里不能夹进别组的列。
      if (last - first + 1 !== ids.length) return false
      for (let position = first; position <= last; position++) {
        if (!ids.includes(order[position]!)) return false
      }
    }
  }

  return true
}

export const COLUMN_META: TableColumnDndMeta[] = [
  { id: 'name', groupId: 'identity', zone: 'start' },
  { id: 'department', groupId: 'identity', zone: 'center' },
  { id: 'status', groupId: 'status', zone: 'center' },
  { id: 'email', groupId: 'email', zone: 'center' },
  { id: 'progress', groupId: 'metrics', zone: 'end' },
  { id: 'level', groupId: 'metrics', zone: 'end' },
]
export const INITIAL_ORDER = COLUMN_META.map((meta) => meta.id)
export const INITIAL_ZONES: Record<string, TableColumnZone> = Object.fromEntries(
  COLUMN_META.map((meta) => [meta.id, meta.zone]),
)

export function pinningFrom(order: readonly string[], zones: Record<string, TableColumnZone>) {
  return {
    start: order.filter((id) => zones[id] === 'start'),
    end: order.filter((id) => zones[id] === 'end'),
  }
}

/**
 * 落点后的归属：insert 只让 active 采用 over 的区；swap 让两者互换。
 * 拖拽预览与松手提交共用同一份计算，避免跟手预览与最终落点不一致。
 */
export function zonesAfterDrop(
  zones: Record<string, TableColumnZone>,
  activeId: string,
  overId: string,
  mode: TableCrossZoneMode,
) {
  const from = zones[activeId]
  const to = zones[overId]
  if (!from || !to || activeId === overId || from === to) return zones
  const next = { ...zones, [activeId]: to }
  if (mode === 'swap') next[overId] = from
  return next
}

export const COLUMN_DND_HINT =
  '上方开关是示例里的落点限制，不是组件内置能力：不勾「限制跨越固定区」可跨固定区，不勾「限制拆分分组」可拆开分组；跨区语义决定拖入后是插入还是交换。'
