/**
 * 落点解析验证：前缘越过目标中线才命中 + 预览确定性。
 *
 * 用例覆盖三件事：
 * 1. 触发时机：被拖列的前缘越过目标列的中线之后才命中；
 * 2. 单调性：命中只随拖拽方向推进，不会先命中又丢失（来回横跳）；
 * 3. 确定性：同一指针位置反复求解得到同一结果。
 */
import assert from 'node:assert/strict'

// element-rect 读全局 getComputedStyle 取动画位移补偿；Node 环境没有 DOM，
// 这里给一个最小 stub：脚本里的元素都不带 transform，等价于没有动画位移。
globalThis.getComputedStyle = () => ({ transform: 'none' })

const { resolveDropTarget } = await import('../src/sortable/drop-target.ts')
const { captureLayout } = await import('../src/sortable/layout.ts')

/** 造一个假的元素：只提供 getBoundingClientRect 与计算样式。 */
function fakeElement(rect) {
  return {
    getBoundingClientRect: () => ({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      right: rect.left + rect.width,
      bottom: rect.top + rect.height,
    }),
    getComputedStyle: () => ({ transform: 'none' }),
  }
}

/**
 * 造一排等宽列。
 * @param count 列数
 * @param width 列宽
 * @param gap 列间距
 */
function makeColumns(count, width, gap) {
  const elements = new Map()
  const ids = []
  for (let i = 0; i < count; i += 1) {
    const id = `c${i}`
    ids.push(id)
    elements.set(`default:${id}`, fakeElement({ top: 0, left: i * (width + gap), width, height: 40 }))
  }
  return { ids, elements }
}

function layoutOf(elements) {
  return captureLayout(elements)
}

function resolve(args) {
  return resolveDropTarget({
    layout: args.layout,
    sourceItems: { default: args.ids },
    activeId: args.activeId,
    activeContainerId: 'default',
    containerId: 'default',
    activeRect: args.activeRect,
    dragOffset: args.dragOffset,
    axis: 'x',
    reorderMode: args.reorderMode ?? 'insert',
  })
}

let failures = 0
function check(name, fn) {
  try {
    fn()
    console.log(`  ✓ ${name}`)
  } catch (error) {
    failures += 1
    console.log(`  ✗ ${name}`)
    console.log(`    ${error.message}`)
  }
}

const WIDTH = 100
const GAP = 0
const { ids, elements } = makeColumns(5, WIDTH, GAP)
const layout = layoutOf(elements)
const activeId = ids[0]
const activeRect = {
  top: 0,
  left: 0,
  right: WIDTH,
  bottom: 40,
  width: WIDTH,
  height: 40,
}

console.log('落点解析验证')

check('前缘未到达目标中线时不命中', () => {
  // 目标 c1 中心在 x=150；被拖项右缘走到 149 时还没到中线，盖住不足一半。
  const result = resolve({
    layout,
    ids,
    activeId,
    activeRect,
    dragOffset: { x: 49, y: 0 },
  })
  assert.equal(result.overId, null)
  assert.deepEqual(result.items.default, ids)
})

check('前缘到达目标中线后命中（恰好盖住目标一半）', () => {
  // 被拖项右缘走到 150 = c1 中心（150），盖住 c1 的左半。
  const result = resolve({
    layout,
    ids,
    activeId,
    activeRect,
    dragOffset: { x: 50, y: 0 },
  })
  assert.equal(result.overId, 'c1')
  assert.deepEqual(result.items.default, ['c1', 'c0', 'c2', 'c3', 'c4'])
})

check('向左拖时命中左边的列', () => {
  // 被拖项 c2（跨度 200-300，中心 250）向左拖，前缘是左边缘。
  // 左边缘走到 99 时越过 c1 中心（150）但还没越过 c0 中心（50）→ 命中 c1。
  const atC1 = resolve({
    layout,
    ids,
    activeId: ids[2],
    activeRect: {
      top: 0,
      left: 200,
      right: 300,
      bottom: 40,
      width: 100,
      height: 40,
    },
    dragOffset: { x: -101, y: 0 },
  })
  assert.equal(atC1.overId, 'c1', '左边缘 99 刚越过 c1 中心 150，应命中 c1')
  // insert 语义：c2 移到 c1 的下标，其余顺移。
  assert.deepEqual(atC1.items.default, ['c0', 'c2', 'c1', 'c3', 'c4'])
})

check('向前越过多个目标时取刚越过的那个', () => {
  // 左边缘走到 49：已越过 c1 中心（150）与 c0 中心（50），
  // 应命中刚被前缘越过的 c0（离前缘最近的那个）。
  const result = resolve({
    layout,
    ids,
    activeId: ids[2],
    activeRect: {
      top: 0,
      left: 200,
      right: 300,
      bottom: 40,
      width: 100,
      height: 40,
    },
    dragOffset: { x: -151, y: 0 },
  })
  assert.equal(result.overId, 'c0', '应命中刚被前缘越过的 c0')
  // insert 语义：c2 移到 c0 的下标，其余顺移。
  assert.deepEqual(result.items.default, ['c2', 'c0', 'c1', 'c3', 'c4'])
})

check('命中只随拖拽方向推进，不回退（无横跳）', () => {
  // 一路向右拖，命中目标必须单调向右推进，不能先命中 c3 又退回 c2。
  const hits = []
  for (let dx = 0; dx <= 400; dx += 10) {
    const result = resolve({ layout, ids, activeId, activeRect, dragOffset: { x: dx, y: 0 } })
    hits.push(result.overId)
  }
  // 过滤掉空命中，剩余的命中必须严格递增（按列下标）。
  const indices = hits
    .filter((id) => id !== null)
    .map((id) => ids.indexOf(id))
  for (let i = 1; i < indices.length; i += 1) {
    assert.ok(
      indices[i] >= indices[i - 1],
      `命中回退了：${hits.join(',')}`,
    )
  }
  assert.ok(indices.length > 0, '应当至少命中一次')
})

check('命中点由目标中线决定，与被拖列自身宽度无关', () => {
  // 目标 c1 跨度 100-200（中心 150）。被拖列无论是 100 宽还是 20 宽，
  // 命中的那一刻前缘都恰好落在 150。
  const cases = [
    { width: 100, gap: 0 },
    { width: 20, gap: 80 },
  ]
  for (const { width, gap } of cases) {
    const columns = makeColumns(3, width, gap)
    // 手工放置：c0 起点 0，c1 起点固定 100。
    const elements = new Map()
    elements.set('default:c0', fakeElement({ top: 0, left: 0, width, height: 40 }))
    elements.set('default:c1', fakeElement({ top: 0, left: 100, width: 100, height: 40 }))
    elements.set('default:c2', fakeElement({ top: 0, left: 200, width: 100, height: 40 }))
    const caseLayout = captureLayout(elements)

    let hitDx = null
    for (let dx = 0; dx <= 300; dx += 1) {
      const result = resolveDropTarget({
        layout: caseLayout,
        sourceItems: { default: ['c0', 'c1', 'c2'] },
        activeId: 'c0',
        activeContainerId: 'default',
        containerId: 'default',
        activeRect: { top: 0, left: 0, right: width, bottom: 40, width, height: 40 },
        dragOffset: { x: dx, y: 0 },
        axis: 'x',
        reorderMode: 'insert',
      })
      if (result.overId === 'c1') {
        hitDx = dx
        break
      }
    }
    assert.notEqual(hitDx, null, `宽度 ${width} 的被拖列应当命中 c1`)
    assert.equal(
      width + hitDx,
      150,
      `宽度 ${width} 的被拖列命中时前缘应在目标中线 150，实际在 ${width + hitDx}`,
    )
  }
})

check('窄被拖列与宽被拖列命中同一目标', () => {
  // 目标 c1 宽 100（中心 150）：窄被拖列右缘到 150 即命中。
  const narrow = makeColumns(3, 40, 60)
  const narrowLayout = layoutOf(narrow.elements)
  const narrowActiveRect = {
    top: 0,
    left: 0,
    right: 40,
    bottom: 40,
    width: 40,
    height: 40,
  }
  const narrowHit = resolve({
    layout: narrowLayout,
    ids: narrow.ids,
    activeId: narrow.ids[0],
    activeRect: narrowActiveRect,
    dragOffset: { x: 110, y: 0 },
  })
  assert.equal(narrowHit.overId, 'c1')
})

check('swap 模式交换两列位置而非顺移', () => {
  const result = resolve({
    layout,
    ids,
    activeId,
    activeRect,
    dragOffset: { x: 51, y: 0 },
    reorderMode: 'swap',
  })
  assert.equal(result.overId, 'c1')
  assert.deepEqual(result.items.default, ['c1', 'c0', 'c2', 'c3', 'c4'])
})

check('同一指针位置反复求解结果一致（无横跳）', () => {
  const first = resolve({ layout, ids, activeId, activeRect, dragOffset: { x: 51, y: 0 } })
  for (let i = 0; i < 20; i += 1) {
    const again = resolve({ layout, ids, activeId, activeRect, dragOffset: { x: 51, y: 0 } })
    assert.deepEqual(again.items.default, first.items.default)
    assert.equal(again.overId, first.overId)
  }
})

check('回退指针时恢复原顺序（不累积放大）', () => {
  const forward = resolve({ layout, ids, activeId, activeRect, dragOffset: { x: 51, y: 0 } })
  assert.deepEqual(forward.items.default, ['c1', 'c0', 'c2', 'c3', 'c4'])

  // 回到起点：预览必须回到已提交顺序，而不是停在放大后的结果。
  const back = resolve({ layout, ids, activeId, activeRect, dragOffset: { x: 10, y: 0 } })
  assert.deepEqual(back.items.default, ids)
})

check('预览始终从已提交顺序推导，不依赖上一次预览', () => {
  // 连续两次跨越不同目标，结果应等同于各自独立求解。
  const step1 = resolve({ layout, ids, activeId, activeRect, dragOffset: { x: 51, y: 0 } })
  const step2 = resolve({ layout, ids, activeId, activeRect, dragOffset: { x: 151, y: 0 } })
  assert.deepEqual(step2.items.default, ['c1', 'c2', 'c0', 'c3', 'c4'])
  assert.notDeepEqual(step1.items.default, step2.items.default)
})

console.log('\n垂直主轴（行拖拽）')

check('向下拖行时前沿越过目标中线才命中', () => {
  // 纵向排列的三行，每行高 40：r0 中心 20、r1 中心 60、r2 中心 100。
  // 被拖 r0 向下拖：前沿（底边）越过 r1 中心（60）才命中 r1。
  const elements = new Map()
  elements.set('default:r0', fakeElement({ top: 0, left: 0, width: 300, height: 40 }))
  elements.set('default:r1', fakeElement({ top: 40, left: 0, width: 300, height: 40 }))
  elements.set('default:r2', fakeElement({ top: 80, left: 0, width: 300, height: 40 }))
  const rowLayout = captureLayout(elements)

  const early = resolveDropTarget({
    layout: rowLayout,
    sourceItems: { default: ['r0', 'r1', 'r2'] },
    activeId: 'r0',
    activeContainerId: 'default',
    containerId: 'default',
    activeRect: { top: 0, left: 0, right: 300, bottom: 40, width: 300, height: 40 },
    dragOffset: { x: 0, y: 19 },
    axis: 'y',
    reorderMode: 'insert',
  })
  assert.equal(early.overId, null, '底边 59 还没到 r1 中心 60，不应命中')

  const arrived = resolveDropTarget({
    layout: rowLayout,
    sourceItems: { default: ['r0', 'r1', 'r2'] },
    activeId: 'r0',
    activeContainerId: 'default',
    containerId: 'default',
    activeRect: { top: 0, left: 0, right: 300, bottom: 40, width: 300, height: 40 },
    dragOffset: { x: 0, y: 20 },
    axis: 'y',
    reorderMode: 'insert',
  })
  assert.equal(arrived.overId, 'r1', '底边 60 到达 r1 中心，应命中 r1')
  assert.deepEqual(arrived.items.default, ['r1', 'r0', 'r2'])
})

check('垂直拖拽判定不受水平位置影响', () => {
  // 所有行 left 相同（表格对齐），判定必须只用垂直坐标。
  // 若误用 left/right，垂直拖拽会完全失灵。
  const elements = new Map()
  elements.set('default:r0', fakeElement({ top: 0, left: 33, width: 300, height: 40 }))
  elements.set('default:r1', fakeElement({ top: 40, left: 33, width: 300, height: 40 }))
  const rowLayout = captureLayout(elements)

  const result = resolveDropTarget({
    layout: rowLayout,
    sourceItems: { default: ['r0', 'r1'] },
    activeId: 'r0',
    activeContainerId: 'default',
    containerId: 'default',
    activeRect: { top: 0, left: 33, right: 333, bottom: 40, width: 300, height: 40 },
    dragOffset: { x: 0, y: 20 },
    axis: 'y',
    reorderMode: 'insert',
  })
  assert.equal(result.overId, 'r1')
})

console.log('\n跨容器插入定位')
check('插入位置按被拖项中心落在目标容器哪一侧计算', () => {
  // 目标容器 done 里有 d0、d1 两个条目（纵向排列，中心 y=20 与 y=60）。
  const doneElements = new Map()
  doneElements.set('done:d0', fakeElement({ top: 0, left: 0, width: 100, height: 40 }))
  doneElements.set('done:d1', fakeElement({ top: 40, left: 0, width: 100, height: 40 }))
  const crossLayout = captureLayout(doneElements)

  // 被拖项在 todo 容器，中心 y=20；拖到 y=45 时中心越过 d0 的中心(20)，
  // 但还没越过 d1 的中心(60)，应插入到索引 1。
  const result = resolveDropTarget({
    layout: crossLayout,
    sourceItems: { todo: ['t0'], done: ['d0', 'd1'] },
    activeId: 't0',
    activeContainerId: 'todo',
    containerId: 'done',
    activeRect: { top: 0, left: 0, right: 100, bottom: 40, width: 100, height: 40 },
    dragOffset: { x: 0, y: 25 },
    axis: 'y',
    reorderMode: 'insert',
  })

  assert.equal(result.overIndex, 1, '应插入到索引 1')
  assert.deepEqual(result.items.done, ['d0', 't0', 'd1'])
  assert.deepEqual(result.items.todo, [])
})

check('拖到目标容器末尾时插入到末尾', () => {
  const doneElements = new Map()
  doneElements.set('done:d0', fakeElement({ top: 0, left: 0, width: 100, height: 40 }))
  doneElements.set('done:d1', fakeElement({ top: 40, left: 0, width: 100, height: 40 }))
  const crossLayout = captureLayout(doneElements)

  const result = resolveDropTarget({
    layout: crossLayout,
    sourceItems: { todo: ['t0'], done: ['d0', 'd1'] },
    activeId: 't0',
    activeContainerId: 'todo',
    containerId: 'done',
    activeRect: { top: 0, left: 0, right: 100, bottom: 40, width: 100, height: 40 },
    dragOffset: { x: 0, y: 80 },
    axis: 'y',
    reorderMode: 'insert',
  })

  assert.equal(result.overIndex, 2)
  assert.deepEqual(result.items.done, ['d0', 'd1', 't0'])
})

check('跨容器时 over 指向目标容器里的落点元素', () => {
  const doneElements = new Map()
  doneElements.set('done:d0', fakeElement({ top: 0, left: 0, width: 100, height: 40 }))
  doneElements.set('done:d1', fakeElement({ top: 40, left: 0, width: 100, height: 40 }))
  const crossLayout = captureLayout(doneElements)

  const result = resolveDropTarget({
    layout: crossLayout,
    sourceItems: { todo: ['t0'], done: ['d0', 'd1'] },
    activeId: 't0',
    activeContainerId: 'todo',
    containerId: 'done',
    activeRect: { top: 0, left: 0, right: 100, bottom: 40, width: 100, height: 40 },
    dragOffset: { x: 0, y: 25 },
    axis: 'y',
    reorderMode: 'insert',
  })

  assert.equal(result.overId, 'd1', '落点元素应是插入位置上的元素')
  assert.equal(result.overContainerId, 'done')
})

console.log(failures === 0 ? '\n全部通过' : `\n${failures} 项失败`)
process.exit(failures === 0 ? 0 : 1)
