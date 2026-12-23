// 示例共享数据：集中在此，示例文件只保留渲染逻辑。
import type { TablePerson } from './_table-data-core'
import { people } from './_table-data-core'

// from expansion example
export type TreePerson = TablePerson & { children?: TreePerson[] }

// `noUncheckedIndexedAccess` makes `people[i]` possibly undefined; spreading it would turn every
// field optional. Pin the four shared fixtures once and reuse them at every depth.
const [ada, grace, alan, katherine] = people as [TablePerson, TablePerson, TablePerson, TablePerson]

// Distinct names at every level: a sub row that repeats a top-level name hides the depth indent.
export const expandTreeData: TreePerson[] = [
  {
    ...ada,
    children: [
      { ...grace, id: 'p-01-a', name: 'Margaret Hamilton' },
      {
        ...alan,
        id: 'p-01-b',
        name: 'Anita Borg',
        children: [{ ...katherine, id: 'p-01-b-1', name: 'Jean Bartik' }],
      },
    ],
  },
  { ...grace },
  { ...alan },
  { ...katherine },
]

// from nested-table example
export type GroupPerson = TablePerson & { children?: TablePerson[] }

export const nestedData: GroupPerson[] = [
  {
    id: 'g-01',
    name: 'Engineering team',
    department: 'Platform',
    status: 'active',
    progress: 0,
    children: [people[0]!, people[1]!],
  },
  {
    id: 'g-02',
    name: 'Research team',
    department: 'Data',
    status: 'active',
    progress: 0,
    children: [people[2]!, people[3]!],
  },
]

// from row-dnd example
export type DndRow = TablePerson & { children?: DndRow[] }

export const rowDndData: DndRow[] = [
  {
    id: 'p-01',
    name: 'Ada Lovelace',
    department: 'Engineering',
    status: 'active',
    progress: 92,
    children: [
      {
        id: 'p-01-a',
        name: 'Margaret Hamilton',
        department: 'Engineering',
        status: 'active',
        progress: 88,
      },
      {
        id: 'p-01-b',
        name: 'Alan Turing',
        department: 'Engineering',
        status: 'paused',
        progress: 48,
      },
    ],
  },
  {
    id: 'p-02',
    name: 'Grace Hopper',
    department: 'Platform',
    status: 'active',
    progress: 84,
    children: [
      { id: 'p-02-a', name: 'Anita Borg', department: 'Platform', status: 'invited', progress: 70 },
    ],
  },
  {
    id: 'p-03',
    name: 'Katherine Johnson',
    department: 'Analytics',
    status: 'invited',
    progress: 24,
  },
  { id: 'p-04', name: 'Linus Torvalds', department: 'Platform', status: 'active', progress: 73 },
]

export const rowDndTopIds = ['p-03']

export const rowDndBottomIds = ['p-04']

// from tree example
export type Team = {
  id: string
  name: string
  lead: string
  headcount: number
  children?: Team[]
}

// 树不是另一套 row model：`children` 字段 + `getSubRows` 就够了，展开态仍是 TanStack 的 expanded state。
export const treeTableData: Team[] = [
  {
    id: 't-eng',
    name: 'Engineering',
    lead: 'Ada Lovelace',
    headcount: 14,
    children: [
      { id: 't-eng-core', name: 'Core Platform', lead: 'Grace Hopper', headcount: 6 },
      { id: 't-eng-ui', name: 'Design System', lead: 'Lin Wei', headcount: 5 },
    ],
  },
  {
    id: 't-data',
    name: 'Data',
    lead: 'Katherine Johnson',
    headcount: 9,
    children: [
      {
        id: 't-data-bi',
        name: 'Analytics',
        lead: 'Sofia Chen',
        headcount: 4,
        children: [{ id: 't-data-bi-infra', name: 'BI Infra', lead: 'Alan Turing', headcount: 2 }],
      },
    ],
  },
  { id: 't-ops', name: 'Operations', lead: 'Margaret Hamilton', headcount: 7 },
]
