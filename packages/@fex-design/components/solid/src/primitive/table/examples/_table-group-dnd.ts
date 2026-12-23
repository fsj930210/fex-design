/**
 * 分组整组拖拽的块模型。Sortable 的 item 只能是单个 id，因此把「可拖拽单元」
 * 定义为 block：分组块包含多个叶列，独立列块只有一个叶列。拖拽中 items /
 * previewItems 都是块 id，展开后才作为 TanStack 的 columnOrder。
 */
export interface ColumnBlock {
  id: string
  columnIds: string[]
  label: string
}

const identity: ColumnBlock = {
  id: 'identity',
  columnIds: ['name', 'department'],
  label: 'Identity',
}
const metrics: ColumnBlock = {
  id: 'metrics',
  columnIds: ['progress', 'level'],
  label: 'Metrics',
}
const status: ColumnBlock = { id: 'status', columnIds: ['status'], label: 'Status' }
const email: ColumnBlock = { id: 'email', columnIds: ['email'], label: 'Email' }

const groupedBlocks: ColumnBlock[] = [identity, status, email, metrics]
const flatBlocks: ColumnBlock[] = [
  { id: 'name', columnIds: ['name'], label: 'Name' },
  { id: 'department', columnIds: ['department'], label: 'Department' },
  status,
  email,
  { id: 'progress', columnIds: ['progress'], label: 'Progress' },
  { id: 'level', columnIds: ['level'], label: 'Level' },
]

/** grouped=true 时分组作为整体块；false 时每列都是独立块。 */
export function getColumnBlocks(grouped: boolean): ColumnBlock[] {
  return grouped ? groupedBlocks : flatBlocks
}

/** 把块顺序展开成叶列顺序，作为受控 state.columnOrder。 */
export function expandBlockOrder(order: readonly string[], blocks: readonly ColumnBlock[]) {
  const byId = new Map(blocks.map((block) => [block.id, block]))
  return order.flatMap((id) => byId.get(id)?.columnIds ?? [id])
}

/** 找到某个叶列所属的块 id。 */
export function findBlockId(columnId: string, blocks: readonly ColumnBlock[]) {
  return blocks.find((block) => block.columnIds.includes(columnId))?.id ?? columnId
}

/** 切换分组模式时按当前叶列位置重排新块，避免顺序被重置。 */
export function reflowBlockOrder(
  leafOrder: readonly string[],
  blocks: readonly ColumnBlock[],
): string[] {
  const position = new Map(leafOrder.map((id, index) => [id, index]))
  const keyOf = (block: ColumnBlock) =>
    Math.min(...block.columnIds.map((id) => position.get(id) ?? Number.MAX_SAFE_INTEGER))
  const remaining = [...blocks]
  const result: string[] = []
  while (remaining.length > 0) {
    let best = 0
    for (let index = 1; index < remaining.length; index++) {
      if (keyOf(remaining[index]!) < keyOf(remaining[best]!)) best = index
    }
    result.push(remaining.splice(best, 1)[0]!.id)
  }
  return result
}
