// 示例共享数据：集中在此，示例文件只保留渲染逻辑。
import type { TablePerson } from './_table-data-core'

// from column-pinning-grouped example
export type GroupedPerson = TablePerson & {
  email: string
  phone: string
  timezone: string
  location: string
  level: string
  joined: string
}

export const groupedPinData: GroupedPerson[] = [
  {
    id: 'p-01',
    name: 'Ada Lovelace',
    department: 'Engineering',
    status: 'active',
    progress: 92,
    email: 'ada@acme.io',
    level: 'Senior',
    phone: '+44 20 7946 0101',
    timezone: 'GMT',
    location: 'London',
    joined: '2019-03-11',
  },
  {
    id: 'p-02',
    name: 'Grace Hopper',
    department: 'Platform',
    status: 'active',
    progress: 84,
    email: 'grace@acme.io',
    level: 'Senior',
    phone: '+1 212 555 0132',
    timezone: 'EST',
    location: 'New York',
    joined: '2020-07-02',
  },
  {
    id: 'p-03',
    name: 'Alan Turing',
    department: 'Research',
    status: 'paused',
    progress: 48,
    email: 'alan@acme.io',
    level: 'Standard',
    phone: '+44 1223 555 0148',
    timezone: 'GMT',
    location: 'Cambridge',
    joined: '2018-11-26',
  },
  {
    id: 'p-04',
    name: 'Katherine Johnson',
    department: 'Analytics',
    status: 'invited',
    progress: 24,
    email: 'katherine@acme.io',
    level: 'Standard',
    phone: '+1 757 555 0177',
    timezone: 'EST',
    location: 'Hampton',
    joined: '2021-05-17',
  },
  {
    id: 'p-05',
    name: 'Margaret Hamilton',
    department: 'Engineering',
    status: 'active',
    progress: 96,
    email: 'margaret@acme.io',
    level: 'Senior',
    phone: '+1 617 555 0193',
    timezone: 'EST',
    location: 'Boston',
    joined: '2017-09-04',
  },
]

// from column-pinning example
export type PinnedColumnPerson = TablePerson & {
  email: string
  role: string
  level: string
  location: string
  joined: string
  projects: number
  team: string
  timezone: string
}

export const pinnedColumnData: PinnedColumnPerson[] = [
  {
    id: 'p-01',
    name: 'Ada Lovelace',
    department: 'Engineering',
    status: 'active',
    progress: 92,
    email: 'ada@acme.io',
    role: 'Compiler',
    level: 'Senior',
    location: 'London',
    joined: '2021-03-08',
    projects: 6,
    team: 'Language',
    timezone: 'GMT',
  },
  {
    id: 'p-02',
    name: 'Grace Hopper',
    department: 'Platform',
    status: 'active',
    progress: 84,
    email: 'grace@acme.io',
    role: 'Runtime',
    level: 'Senior',
    location: 'New York',
    joined: '2020-11-02',
    projects: 4,
    team: 'Infra',
    timezone: 'EST',
  },
  {
    id: 'p-03',
    name: 'Alan Turing',
    department: 'Research',
    status: 'paused',
    progress: 48,
    email: 'alan@acme.io',
    role: 'Research',
    level: 'Standard',
    location: 'Cambridge',
    joined: '2023-01-16',
    projects: 2,
    team: 'Foundations',
    timezone: 'GMT',
  },
  {
    id: 'p-04',
    name: 'Katherine Johnson',
    department: 'Analytics',
    status: 'invited',
    progress: 24,
    email: 'katherine@acme.io',
    role: 'Analytics',
    level: 'Standard',
    location: 'Hampton',
    joined: '2024-06-03',
    projects: 1,
    team: 'Insights',
    timezone: 'EST',
  },
  {
    id: 'p-05',
    name: 'Margaret Hamilton',
    department: 'Engineering',
    status: 'active',
    progress: 96,
    email: 'margaret@acme.io',
    role: 'Flight',
    level: 'Senior',
    location: 'Boston',
    joined: '2019-08-19',
    projects: 8,
    team: 'Flight Software',
    timezone: 'EST',
  },
  {
    id: 'p-06',
    name: 'Barbara Liskov',
    department: 'Platform',
    status: 'active',
    progress: 61,
    email: 'barbara@acme.io',
    role: 'Types',
    level: 'Senior',
    location: 'Boston',
    joined: '2022-02-21',
    projects: 5,
    team: 'Language',
    timezone: 'EST',
  },
]
