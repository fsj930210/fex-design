// 示例共享的基础人员数据。
export type TablePerson = {
  id: string
  name: string
  department: string
  status: 'active' | 'paused' | 'invited'
  progress: number
}

export const people: TablePerson[] = [
  { id: 'p-01', name: 'Ada Lovelace', department: 'Engineering', status: 'active', progress: 92 },
  { id: 'p-02', name: 'Grace Hopper', department: 'Platform', status: 'active', progress: 84 },
  { id: 'p-03', name: 'Alan Turing', department: 'Research', status: 'paused', progress: 48 },
  {
    id: 'p-04',
    name: 'Katherine Johnson',
    department: 'Analytics',
    status: 'invited',
    progress: 24,
  },
]

/** 列管理示例用的多字段数据，方便展示分组表头和分组面板。 */
export type ManagedPerson = TablePerson & {
  email: string
  location: string
  role: string
}

export const managedPeople: ManagedPerson[] = [
  ...people.map((person, index) => ({
    ...person,
    email: `${person.name.split(' ')[0]?.toLowerCase() ?? 'user'}@fex.dev`,
    location: ['London', 'New York', 'Berlin', 'Paris'][index] ?? 'London',
    role: ['Engineer', 'Tech Lead', 'Researcher', 'Analyst'][index] ?? 'Engineer',
  })),
  {
    id: 'p-05',
    name: 'Lin Wei',
    department: 'Design',
    status: 'active',
    progress: 67,
    email: 'lin@fex.dev',
    location: 'Shanghai',
    role: 'Designer',
  },
  {
    id: 'p-06',
    name: 'Sofia Chen',
    department: 'Support',
    status: 'paused',
    progress: 41,
    email: 'sofia@fex.dev',
    location: 'Singapore',
    role: 'Support Lead',
  },
]
