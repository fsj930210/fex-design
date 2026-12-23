// 示例共享数据：集中在此，示例文件只保留渲染逻辑。


// from merged-cells.tsx
export type MergedRow = {
  id: string
  name: string
  email: string
  phone: string
  status: string
  span2?: boolean
  covered?: boolean
}

export const mergedData: MergedRow[] = [
  {
    id: 'ada-1',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    phone: '+44 20 7946 0958',
    status: 'active',
    span2: true,
  },
  {
    id: 'ada-2',
    name: 'Ada Lovelace',
    email: 'ada@work.example.com',
    phone: '+44 20 7946 1122',
    status: 'active',
    covered: true,
  },
  {
    id: 'grace',
    name: 'Grace Hopper',
    email: 'grace@example.com',
    phone: '+1 202 555 0143',
    status: 'active',
  },
  {
    id: 'alan',
    name: 'Alan Turing',
    email: 'alan@example.com',
    phone: '+44 20 7946 2233',
    status: 'paused',
  },
]

// from row-pinning.tsx
export type PinnedRowPerson = {
  id: string
  name: string
  department: string
  role: string
  location: string
  progress: number
}

export const rowPinData: PinnedRowPerson[] = [
  {
    id: 'r-01',
    name: 'Ada Lovelace',
    department: 'Engineering',
    role: 'Architect',
    location: 'London',
    progress: 92,
  },
  {
    id: 'r-02',
    name: 'Grace Hopper',
    department: 'Platform',
    role: 'Staff Engineer',
    location: 'New York',
    progress: 84,
  },
  {
    id: 'r-03',
    name: 'Alan Turing',
    department: 'Research',
    role: 'Principal',
    location: 'Cambridge',
    progress: 48,
  },
  {
    id: 'r-04',
    name: 'Katherine Johnson',
    department: 'Analytics',
    role: 'Data Lead',
    location: 'Hampton',
    progress: 24,
  },
  {
    id: 'r-05',
    name: 'Linus Torvalds',
    department: 'Platform',
    role: 'Maintainer',
    location: 'Portland',
    progress: 73,
  },
  {
    id: 'r-06',
    name: 'Barbara Liskov',
    department: 'Research',
    role: 'Scientist',
    location: 'Boston',
    progress: 66,
  },
  {
    id: 'r-07',
    name: 'Margaret Hamilton',
    department: 'Engineering',
    role: 'Director',
    location: 'Boston',
    progress: 88,
  },
  {
    id: 'r-08',
    name: 'Donald Knuth',
    department: 'Research',
    role: 'Fellow',
    location: 'Stanford',
    progress: 57,
  },
  {
    id: 'r-09',
    name: 'Radia Perlman',
    department: 'Platform',
    role: 'Engineer',
    location: 'Seattle',
    progress: 79,
  },
  {
    id: 'r-10',
    name: 'Frances Allen',
    department: 'Engineering',
    role: 'Compiler Lead',
    location: 'Yorktown',
    progress: 61,
  },
  {
    id: 'r-11',
    name: 'Shafi Goldwasser',
    department: 'Analytics',
    role: 'Cryptographer',
    location: 'Tel Aviv',
    progress: 45,
  },
  {
    id: 'r-12',
    name: 'Anita Borg',
    department: 'Engineering',
    role: 'Program Lead',
    location: 'Palo Alto',
    progress: 70,
  },
  {
    id: 'r-13',
    name: 'Barbara McClintock',
    department: 'Research',
    role: 'Geneticist',
    location: 'Chicago',
    progress: 52,
  },
  {
    id: 'r-14',
    name: 'Jean Bartik',
    department: 'Platform',
    role: 'Programmer',
    location: 'Austin',
    progress: 38,
  },
  {
    id: 'r-15',
    name: 'Mary Keller',
    department: 'Analytics',
    role: 'Analyst',
    location: 'Denver',
    progress: 83,
  },
]
