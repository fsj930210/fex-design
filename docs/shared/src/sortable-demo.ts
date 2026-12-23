export interface SortableDemoRow {
  id: string
  title: string
  meta: string
}

export const sortableDemoRows: SortableDemoRow[] = [
  { id: 'design', title: '设计评审', meta: '09:00' },
  { id: 'build', title: '接口联调', meta: '11:30' },
  { id: 'docs', title: '文档补齐', meta: '14:00' },
  { id: 'release', title: '版本发布', meta: '18:00' },
]

export const sortableDemoIds = sortableDemoRows.map((row) => row.id)

export function sortableDemoRow(id: string): SortableDemoRow {
  return sortableDemoRows.find((row) => row.id === id) ?? { id, title: id, meta: '' }
}

/** 把 id 列表转成中文标题串，用于事件反馈文案。 */
export function sortableDemoTitles(ids: readonly string[]) {
  return ids.map((id) => sortableDemoRow(id).title).join('、')
}

/**
 * 把手示例里每一行把把手放在哪儿。
 *
 * 位置是行内容的排版结果，不是 Sortable 的属性：同一个列表里行首、行中、行尾
 * 三种位置同时存在，才能说明组件不预设把手在哪一端。
 */
export const sortableDemoHandleSlots: Record<string, 'start' | 'middle' | 'end'> = {
  design: 'start',
  build: 'middle',
  docs: 'end',
  release: 'end',
}

export function sortableDemoHandleSlot(id: string): 'start' | 'middle' | 'end' {
  return sortableDemoHandleSlots[id] ?? 'start'
}

/** 跨容器示例的初始数据：两个具名容器。 */
export const sortableDemoBoard = {
  todo: ['design', 'build', 'docs'],
  done: ['release'],
}

export const sortableDemoClassNames = {
  stack: 'grid w-full gap-3',
  list: 'grid gap-2',
  row: 'justify-between',
  rowTitle: 'font-medium',
  rowMeta: 'text-muted-foreground text-xs',
  handle: 'text-muted-foreground',
  // 把手位置由行内容自己决定：handleRow 只给行加间距，不锁把手在左还是在右。
  handleRow: 'gap-2',
  // 空出来的伸缩位，用来把把手推到行首 / 行中 / 行尾三种位置。
  rowSpacer: 'flex-1',
  // 浮层示例：在行样式之上再加一档，演示 overlay 是独立可覆盖的部件。
  // 只加阴影：线条粗细必须和 item 一致，否则浮层看着比行粗一圈。
  overlayLift: 'shadow-2xl',
  board: 'grid w-full gap-3 sm:grid-cols-2',
  column: 'grid content-start gap-2 rounded-lg border border-dashed border-border p-2',
  columnTitle: 'font-medium text-muted-foreground text-xs',
  feedback: 'text-muted-foreground text-xs',
  axis: 'flex flex-row gap-2',
  axisItem: 'min-w-24 justify-center',
  vertical: 'flex-col',
  presetRow: 'flex items-center gap-3',
  presetValue: 'text-muted-foreground text-xs',
}

export const sortableDemoInitialHint = '拖动任意一项调整顺序'

/** Primitive 示例用视觉变量统一 Item 与 Overlay；间距和尺寸直接写在部件 className 上。 */
export const sortableDemoCssVariables = {
  violet: {
    '--sortable-item-radius': '8px',
    '--sortable-item-border-color': '#c4b5fd',
    '--sortable-item-background': '#faf5ff',
    '--sortable-item-hover-background': '#f3e8ff',
    '--sortable-item-color': '#4c1d95',
  },
  indigo: {
    '--sortable-item-radius': '16px',
    '--sortable-item-border-color': '#818cf8',
    '--sortable-item-background': '#eef2ff',
    '--sortable-item-hover-background': '#e0e7ff',
    '--sortable-item-color': '#312e81',
  },
} as const

/** 自定义渲染示例：业务卡片组件完全不知道 Sortable 存在，只把能力贴上去。 */
export const sortableCustomRenderClassNames = {
  stack: 'grid w-full gap-3',
  list: 'grid gap-2',
  // Item 部件仍负责几何与手势；这层透明外壳让视觉全部交给内部已有的卡片组件。
  // 命名 group 让内部卡片能响应外层写入的 data-active。
  // shadow-none 用来压掉部件自带的阴影：浮层渲染的是同一张卡片，壳上再叠一层
  // 阴影就会变成「卡片外面又套了一层框」。
  itemShell:
    'group/card min-h-0 cursor-grab touch-none select-none rounded-xl border-0 bg-transparent p-0 shadow-none hover:bg-transparent hover:shadow-none data-[active=true]:opacity-100 data-[active=true]:shadow-none',
  card: 'flex w-full items-center gap-3 rounded-xl border border-border bg-background px-3 py-2.5 shadow-sm transition-[box-shadow,border-color,opacity] hover:shadow-md data-[active=true]:border-dashed data-[active=true]:opacity-60 data-[active=true]:shadow-lg group-data-[active=true]/card:border-dashed group-data-[active=true]/card:opacity-60 group-data-[active=true]/card:shadow-lg',
  index:
    'inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary',
  body: 'grid min-w-0 flex-1 gap-0.5',
  title: 'truncate text-sm font-medium',
  description: 'truncate text-muted-foreground text-xs',
  status: 'shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground',
  meta: 'shrink-0 text-muted-foreground text-xs tabular-nums',
  // 这里不给 overlay 单独写样式：浮层直接复用 card，内容也复用同一份，才不会两处漂移。
  feedback: 'text-muted-foreground text-xs',
}

/** 业务卡片自带的字段：Sortable 只消费 id 顺序，不关心这些内容。 */
export const sortableCustomRenderDetails: Record<string, { description: string; status: string }> =
  {
    design: { description: '确认交互稿与视觉规范', status: '设计' },
    build: { description: '联调接口并回归核心流程', status: '开发' },
    docs: { description: '补齐使用文档与示例代码', status: '文档' },
    release: { description: '灰度验证后发布版本', status: '发布' },
  }

export function sortableCustomRenderDetail(id: string) {
  return sortableCustomRenderDetails[id] ?? { description: '自定义卡片内容', status: '待办' }
}

/**
 * 树形排序示例的数据：层级用「每一层一个容器」表达，容器 id 为 `<节点 id>:children`。
 *
 * 排序只发生在一层之内，所以每一层各自是一个 Sortable 容器；节点连同它的子容器
 * 一起换位置，子树自然跟着走。示例自己用基础 DOM 递归拼行，Sortable 只负责手势与排序。
 */
export const sortableTreeRootContainerId = 'tree'

export function sortableTreeChildrenContainerId(nodeId: string) {
  return `${nodeId}:children`
}

export const sortableTreeItems: Record<string, string[]> = {
  tree: ['plan', 'build'],
  'plan:children': ['plan-scope', 'plan-draft'],
  'plan-scope:children': [],
  'plan-draft:children': [],
  'build:children': ['build-api', 'build-ui'],
  'build-api:children': [],
  'build-ui:children': [],
}

export const sortableTreeTitles: Record<string, string> = {
  plan: '需求梳理',
  'plan-scope': '范围确认',
  'plan-draft': '方案草稿',
  build: '开发实现',
  'build-api': '接口开发',
  'build-ui': '页面开发',
}

export function sortableTreeTitle(id: string) {
  return sortableTreeTitles[id] ?? id
}

/** 层级是数据自带的属性，排序不改层级：父级映射只由初始结构决定。 */
export const sortableTreeParentOf: Record<string, string | null> = (() => {
  const map: Record<string, string | null> = {}
  for (const [containerId, ids] of Object.entries(sortableTreeItems)) {
    const parent = containerId === sortableTreeRootContainerId ? null : containerId.replace(/:children$/, '')
    for (const id of ids) map[id] = parent
  }
  return map
})()

export const sortableTreeDefaultExpandedKeys = ['plan', 'build']

export const sortableTreeClassNames = {
  // Root 与每一层容器：行高 32、行与行之间不留缝。
  tree: 'grid',
  children: 'grid',
  node: 'grid',
  // Sortable 的壳：握手势与浮层，视觉全部交给里面那一行。
  shell:
    'relative min-h-0 cursor-grab touch-none select-none rounded-none border-0 bg-transparent p-0 shadow-none hover:bg-transparent hover:shadow-none data-[active=true]:opacity-100 data-[active=true]:shadow-none',
  // 浮层只负责定位与位移，抬起的阴影给里面那一行，免得整行宽的白条压在别的行上。
  overlayShell: 'rounded-none border-0 bg-transparent p-0 shadow-none',
  // 浮层里那一行：只包标题本身，不带上缩进留白。
  row: 'flex items-center',
  // 浮层里那一行加底色描边，否则白底上分不出哪一行在飞。
  overlayRow: 'rounded-md border border-border bg-background px-1 shadow-xl',
  feedback: 'text-muted-foreground text-xs',
}
