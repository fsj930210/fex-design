// 示例共享数据：集中在此，示例文件只保留渲染逻辑。
import type { TablePerson } from './_table-data-core'
import { people } from './_table-data-core'

export type { TablePerson } from './_table-data-core'

// from filtering example
/** Filtering needs more than four rows to be visible, so the example carries its own filterData. */
export const filterData: TablePerson[] = [
  { id: 'f-01', name: 'Ada Lovelace', department: 'Engineering', status: 'active', progress: 92 },
  { id: 'f-02', name: 'Grace Hopper', department: 'Platform', status: 'active', progress: 84 },
  { id: 'f-03', name: 'Alan Turing', department: 'Research', status: 'paused', progress: 48 },
  {
    id: 'f-04',
    name: 'Katherine Johnson',
    department: 'Analytics',
    status: 'invited',
    progress: 24,
  },
  {
    id: 'f-05',
    name: 'Margaret Hamilton',
    department: 'Engineering',
    status: 'active',
    progress: 76,
  },
  { id: 'f-06', name: 'Barbara Liskov', department: 'Platform', status: 'invited', progress: 12 },
  { id: 'f-07', name: 'Edsger Dijkstra', department: 'Research', status: 'paused', progress: 65 },
  { id: 'f-08', name: 'Jean Bartik', department: 'Analytics', status: 'active', progress: 58 },
  { id: 'f-09', name: 'Frances Allen', department: 'Engineering', status: 'paused', progress: 37 },
  { id: 'f-10', name: 'Radia Perlman', department: 'Platform', status: 'active', progress: 80 },
]

export const filterDepartments = ['Engineering', 'Platform', 'Research', 'Analytics'] as const

export const filterStatuses = ['active', 'paused', 'invited'] as const

// from group-dnd example
export type DndPerson = TablePerson & { email: string; level: string }

export const groupDndData: DndPerson[] = [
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

// from grouping example
export const groupingData: TablePerson[] = [
  { id: 'p-01', name: 'Ada Lovelace', department: 'Engineering', status: 'active', progress: 92 },
  { id: 'p-02', name: 'Alan Turing', department: 'Engineering', status: 'active', progress: 76 },
  { id: 'p-03', name: 'Grace Hopper', department: 'Platform', status: 'active', progress: 84 },
  { id: 'p-04', name: 'Barbara Liskov', department: 'Platform', status: 'paused', progress: 61 },
  {
    id: 'p-05',
    name: 'Katherine Johnson',
    department: 'Research',
    status: 'invited',
    progress: 24,
  },
  { id: 'p-06', name: 'Margaret Hamilton', department: 'Research', status: 'active', progress: 88 },
]

// from pagination example
/** A paginationData long enough to page through: 47 rows, ten pages at the default page size. */
export const paginationData: TablePerson[] = [
  { id: 'pg-01', name: 'Ada Lovelace', department: 'Engineering', status: 'active', progress: 92 },
  { id: 'pg-02', name: 'Grace Hopper', department: 'Platform', status: 'active', progress: 84 },
  { id: 'pg-03', name: 'Alan Turing', department: 'Research', status: 'paused', progress: 48 },
  {
    id: 'pg-04',
    name: 'Katherine Johnson',
    department: 'Analytics',
    status: 'invited',
    progress: 24,
  },
  {
    id: 'pg-05',
    name: 'Margaret Hamilton',
    department: 'Engineering',
    status: 'active',
    progress: 76,
  },
  { id: 'pg-06', name: 'Barbara Liskov', department: 'Platform', status: 'invited', progress: 12 },
  { id: 'pg-07', name: 'Edsger Dijkstra', department: 'Research', status: 'paused', progress: 65 },
  { id: 'pg-08', name: 'Jean Bartik', department: 'Analytics', status: 'active', progress: 58 },
  { id: 'pg-09', name: 'Frances Allen', department: 'Engineering', status: 'paused', progress: 37 },
  { id: 'pg-10', name: 'Radia Perlman', department: 'Platform', status: 'active', progress: 80 },
  {
    id: 'pg-11',
    name: 'Linus Torvalds',
    department: 'Engineering',
    status: 'active',
    progress: 71,
  },
  { id: 'pg-12', name: 'Anita Borg', department: 'Research', status: 'invited', progress: 33 },
  { id: 'pg-13', name: 'Donald Knuth', department: 'Research', status: 'active', progress: 88 },
  {
    id: 'pg-14',
    name: 'Shafi Goldwasser',
    department: 'Analytics',
    status: 'active',
    progress: 63,
  },
  {
    id: 'pg-15',
    name: 'Adele Goldberg',
    department: 'Engineering',
    status: 'paused',
    progress: 41,
  },
  {
    id: 'pg-16',
    name: 'Karen Sparck Jones',
    department: 'Research',
    status: 'invited',
    progress: 27,
  },
  { id: 'pg-17', name: 'Hedy Lamarr', department: 'Platform', status: 'active', progress: 54 },
  { id: 'pg-18', name: 'Mary Keller', department: 'Analytics', status: 'active', progress: 69 },
  { id: 'pg-19', name: 'Sophie Wilson', department: 'Engineering', status: 'active', progress: 90 },
  { id: 'pg-20', name: 'Betty Holberton', department: 'Analytics', status: 'paused', progress: 44 },
  { id: 'pg-21', name: 'Evelyn Granville', department: 'Research', status: 'active', progress: 72 },
  { id: 'pg-22', name: 'Thelma Estrin', department: 'Platform', status: 'paused', progress: 39 },
  { id: 'pg-23', name: 'Erna Hoover', department: 'Engineering', status: 'invited', progress: 18 },
  {
    id: 'pg-24',
    name: 'Barbara McClintock',
    department: 'Research',
    status: 'active',
    progress: 81,
  },
  { id: 'pg-25', name: 'Carol Shaw', department: 'Engineering', status: 'active', progress: 87 },
  { id: 'pg-26', name: 'Lynn Conway', department: 'Platform', status: 'paused', progress: 56 },
  { id: 'pg-27', name: 'Susan Kare', department: 'Analytics', status: 'active', progress: 74 },
  { id: 'pg-28', name: 'Joan Clarke', department: 'Research', status: 'invited', progress: 29 },
  { id: 'pg-29', name: 'Adele Katz', department: 'Engineering', status: 'active', progress: 68 },
  { id: 'pg-30', name: 'Ida Rhodes', department: 'Platform', status: 'active', progress: 83 },
  {
    id: 'pg-31',
    name: 'Klara Dan von Neumann',
    department: 'Analytics',
    status: 'paused',
    progress: 42,
  },
  { id: 'pg-32', name: 'Mary Wilkes', department: 'Engineering', status: 'invited', progress: 22 },
  { id: 'pg-33', name: 'Ruth Teitelbaum', department: 'Research', status: 'active', progress: 77 },
  { id: 'pg-34', name: 'Kathleen Booth', department: 'Platform', status: 'active', progress: 64 },
  { id: 'pg-35', name: 'Marlyn Meltzer', department: 'Analytics', status: 'paused', progress: 35 },
  {
    id: 'pg-36',
    name: 'Frances Spence',
    department: 'Engineering',
    status: 'active',
    progress: 91,
  },
  { id: 'pg-37', name: 'Betty Snyder', department: 'Research', status: 'invited', progress: 26 },
  { id: 'pg-38', name: 'Rózsa Péter', department: 'Platform', status: 'active', progress: 73 },
  {
    id: 'pg-39',
    name: 'Stephanie Shirley',
    department: 'Analytics',
    status: 'paused',
    progress: 47,
  },
  { id: 'pg-40', name: 'Jean Sammet', department: 'Engineering', status: 'active', progress: 79 },
  { id: 'pg-41', name: 'Mary Shaw', department: 'Research', status: 'active', progress: 66 },
  { id: 'pg-42', name: 'Barbara Grosz', department: 'Platform', status: 'invited', progress: 31 },
  { id: 'pg-43', name: 'Ruzena Bajcsy', department: 'Analytics', status: 'active', progress: 70 },
  { id: 'pg-44', name: 'Lydia Kavraki', department: 'Engineering', status: 'paused', progress: 52 },
  { id: 'pg-45', name: 'Daphne Koller', department: 'Research', status: 'active', progress: 85 },
  { id: 'pg-46', name: 'Fei-Fei Li', department: 'Platform', status: 'active', progress: 89 },
  {
    id: 'pg-47',
    name: 'Cynthia Breazeal',
    department: 'Analytics',
    status: 'invited',
    progress: 34,
  },
]

// from row-number example
/** 12 行、每页 5 行，翻两页就能看出「当页」和「全量」的差别。 */
export const rowNumberData: TablePerson[] = [
  { id: 'rn-01', name: 'Ada Lovelace', department: 'Engineering', status: 'active', progress: 92 },
  { id: 'rn-02', name: 'Grace Hopper', department: 'Platform', status: 'active', progress: 84 },
  { id: 'rn-03', name: 'Alan Turing', department: 'Research', status: 'paused', progress: 48 },
  {
    id: 'rn-04',
    name: 'Katherine Johnson',
    department: 'Analytics',
    status: 'invited',
    progress: 24,
  },
  {
    id: 'rn-05',
    name: 'Margaret Hamilton',
    department: 'Engineering',
    status: 'active',
    progress: 76,
  },
  { id: 'rn-06', name: 'Barbara Liskov', department: 'Platform', status: 'invited', progress: 12 },
  { id: 'rn-07', name: 'Edsger Dijkstra', department: 'Research', status: 'paused', progress: 65 },
  { id: 'rn-08', name: 'Jean Bartik', department: 'Analytics', status: 'active', progress: 58 },
  { id: 'rn-09', name: 'Frances Allen', department: 'Engineering', status: 'paused', progress: 37 },
  { id: 'rn-10', name: 'Radia Perlman', department: 'Platform', status: 'active', progress: 80 },
  { id: 'rn-11', name: 'Anita Borg', department: 'Research', status: 'invited', progress: 33 },
  { id: 'rn-12', name: 'Donald Knuth', department: 'Research', status: 'active', progress: 88 },
]

// from selection example
export type SelectionPerson = TablePerson & { disabled?: boolean }

export const selectionData: SelectionPerson[] = [
  ...people,
  {
    id: 'p-05',
    name: 'Disabled User',
    department: 'Analytics',
    status: 'paused',
    progress: 0,
    disabled: true,
  },
]

// from server-interaction example
/** 造一批数据让分页有多页可翻；真实项目里 rows 和 total 都由服务端返回。 */
export const remoteData: TablePerson[] = Array.from({ length: 47 }, (_, index) => {
  const base = people[index % people.length]!
  return { ...base, id: `srv-${index + 1}`, name: `${base.name} #${index + 1}` }
})

// from sticky example
// 页面级吸顶要的是「整页滚」：这里给一个确定高度的滚动容器（等价于调用方自己的滚动区），
// 里面先放一条 40px 的固定工具条，表格再把 `offsetHeader` 设成 40 停在它下面。
// 行数要够多，容器真的滚起来才看得出表头停住、表尾吸底。
export const stickyData: TablePerson[] = Array.from({ length: 24 }, (_, index) => {
  const person = people[index % people.length] as TablePerson
  return { ...person, id: `${person.id}-${index}` }
})

// from summary example
// 行数要够多，`scroll.y` 才真的滚起来，吸底表尾才有意义。
export const summaryData: TablePerson[] = Array.from({ length: 16 }, (_, index) => {
  const person = people[index % people.length] as TablePerson
  return { ...person, id: `${person.id}-${index}` }
})

// from virtual example
/** 行数要远大于可视行数，虚拟化才有意义：1000 行只渲染视口里的那十几行。 */
export const virtualRowCount = 1000

export const virtualData: TablePerson[] = Array.from({ length: virtualRowCount }, (_, index) => ({
  ...people[index % people.length]!,
  id: `virtual-${index}`,
}))
