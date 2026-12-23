// 示例共享数据：集中在此，示例文件只保留渲染逻辑。
import type { ManagedPerson } from './_table-data-core'
import { managedPeople } from './_table-data-core'

// from ellipsis example
export type Ticket = {
  id: string
  title: string
  assignee: string
  summary: string
  tags: string
}

export const ticketData: Ticket[] = [
  {
    id: 'T-1042',
    title: 'Sticky header loses its column separator after the body scrolls horizontally',
    assignee: 'Ada Lovelace',
    summary:
      'Scrolling the body to the right makes the 2px header separator disappear on every sticky column, including the ones that are not pinned.',
    tags: 'sticky, separator, overflow',
  },
  {
    id: 'T-1043',
    title: 'Pinned start column keeps a one pixel gap when the table is resized',
    assignee: 'Grace Hopper',
    summary:
      'Resizing the window leaves a hairline gap between the pinned column and the scrolling columns. It only shows up on fractional device pixel ratios.',
    tags: 'pinned, resize, dpr',
  },
  {
    id: 'T-1044',
    title: 'Row virtualization drops the last row when the viewport height is an exact multiple',
    assignee: 'Alan Turing',
    summary:
      'When scroll.y is exactly N rows tall, the final row is not rendered until the user scrolls by one pixel. The overscan window ends on the boundary.',
    tags: 'virtual, overscan, rounding',
  },
  {
    id: 'T-1045',
    title: 'Column panel reorder preview keeps the old order after a cancelled drag',
    assignee: 'Katherine Johnson',
    summary:
      'Pressing Escape during a drag restores the header order but not the preview list inside the columns panel, so both disagree until the panel remounts.',
    tags: 'dnd, escape, state',
  },
]

// from scroll-to example
export type ScrollToRow = ManagedPerson & { started: string }

export const scrollToDates = ['2019-03-04', '2018-07-16', '2020-01-09', '2017-11-27', '2021-05-31']

export const scrollToData: ScrollToRow[] = Array.from({ length: 40 }, (_, index) => {
  const person = managedPeople[index % managedPeople.length] as ManagedPerson
  return {
    ...person,
    id: `${person.id}-${index}`,
    started: scrollToDates[index % scrollToDates.length] as string,
  }
})

// from scroll example
export type ScrollRow = {
  id: string
  name: string
  department: string
  role: string
  email: string
  location: string
  phone: string
  manager: string
  started: string
  progress: number
}

export const scrollData: ScrollRow[] = [
  {
    id: 's-01',
    name: 'Ada Lovelace',
    department: 'Engineering',
    role: 'Architect',
    email: 'ada@acme.io',
    location: 'London',
    phone: '+44 20 7946 0101',
    manager: 'Margaret Hamilton',
    started: '2019-03-04',
    progress: 92,
  },
  {
    id: 's-02',
    name: 'Grace Hopper',
    department: 'Platform',
    role: 'Staff Engineer',
    email: 'grace@acme.io',
    location: 'New York',
    phone: '+1 212 555 0142',
    manager: 'Anita Borg',
    started: '2018-07-16',
    progress: 84,
  },
  {
    id: 's-03',
    name: 'Alan Turing',
    department: 'Research',
    role: 'Principal',
    email: 'alan@acme.io',
    location: 'Cambridge',
    phone: '+44 1223 555 019',
    manager: 'Donald Knuth',
    started: '2020-01-09',
    progress: 48,
  },
  {
    id: 's-04',
    name: 'Katherine Johnson',
    department: 'Analytics',
    role: 'Data Lead',
    email: 'katherine@acme.io',
    location: 'Hampton',
    phone: '+1 757 555 0173',
    manager: 'Shafi Goldwasser',
    started: '2017-11-27',
    progress: 24,
  },
  {
    id: 's-05',
    name: 'Linus Torvalds',
    department: 'Platform',
    role: 'Maintainer',
    email: 'linus@acme.io',
    location: 'Portland',
    phone: '+1 503 555 0164',
    manager: 'Anita Borg',
    started: '2021-05-31',
    progress: 73,
  },
  {
    id: 's-06',
    name: 'Barbara Liskov',
    department: 'Research',
    role: 'Scientist',
    email: 'barbara@acme.io',
    location: 'Boston',
    phone: '+1 617 555 0128',
    manager: 'Donald Knuth',
    started: '2016-09-12',
    progress: 66,
  },
  {
    id: 's-07',
    name: 'Margaret Hamilton',
    department: 'Engineering',
    role: 'Director',
    email: 'margaret@acme.io',
    location: 'Boston',
    phone: '+1 617 555 0119',
    manager: 'Radia Perlman',
    started: '2015-02-23',
    progress: 88,
  },
  {
    id: 's-08',
    name: 'Donald Knuth',
    department: 'Research',
    role: 'Fellow',
    email: 'donald@acme.io',
    location: 'Stanford',
    phone: '+1 650 555 0155',
    manager: 'Barbara Liskov',
    started: '2014-06-02',
    progress: 57,
  },
  {
    id: 's-09',
    name: 'Radia Perlman',
    department: 'Platform',
    role: 'Engineer',
    email: 'radia@acme.io',
    location: 'Seattle',
    phone: '+1 206 555 0187',
    manager: 'Grace Hopper',
    started: '2022-04-18',
    progress: 79,
  },
  {
    id: 's-10',
    name: 'Frances Allen',
    department: 'Engineering',
    role: 'Compiler Lead',
    email: 'frances@acme.io',
    location: 'Yorktown',
    phone: '+1 914 555 0136',
    manager: 'Margaret Hamilton',
    started: '2019-10-07',
    progress: 61,
  },
  {
    id: 's-11',
    name: 'Shafi Goldwasser',
    department: 'Analytics',
    role: 'Cryptographer',
    email: 'shafi@acme.io',
    location: 'Tel Aviv',
    phone: '+972 3 555 0144',
    manager: 'Katherine Johnson',
    started: '2018-12-03',
    progress: 45,
  },
  {
    id: 's-12',
    name: 'Anita Borg',
    department: 'Engineering',
    role: 'Program Lead',
    email: 'anita@acme.io',
    location: 'Palo Alto',
    phone: '+1 650 555 0171',
    manager: 'Radia Perlman',
    started: '2020-08-24',
    progress: 70,
  },
]
