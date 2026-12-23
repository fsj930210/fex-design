# Virtual 视口 Primitive 设计文档

## 0. 结论

需要沉淀，但沉淀的对象不是「一个万能 VirtualList 组件」，而是**一份虚拟视口原语 + 一份纯逻辑**：

- `@fex-design/core/virtual`：零 DOM 的纯计算与类型层。
- `@fex-design/<framework>/primitive/virtual`：`VirtualViewport`（渲染视口）+ `useVirtualViewport`（只借逻辑，不接管 DOM）。

上层 tree / masonry / table / select / listbox 只提供 `count`、`getItemKey`、`estimateSize`、`render(item, index)`，不再各自实现滚动容器、spacer、定位与 `scrollToIndex`。

前置条件：**先锁死五个 `@tanstack/*-virtual` 版本**，否则抽象会把版本差异固化成组件行为差异（见 §7）。

## 1. 现状盘点

### 1.1 五套算法，22 个文件

| 形态 | 位置 | 框架覆盖 | 定位方式 |
| --- | --- | --- | --- |
| tree 视口 | `primitive/tree/tree-virtual-viewport.*` | 5 | 绝对定位 + `translateY` |
| masonry 视口 | `primitive/masonry/masonry-virtual-viewport.*` | 5 | `translate3d` + `lanes` + `measureElement` |
| table 表体 | `primitive/table/table-virtual-body.tsx` | **仅 React** | spacer 行 + `TableRoot` 视口 |
| data-table 行虚拟 | `primitive/data-table/data-table.*` | 5 | spacer 行 + `virtualTop/virtualBottom` |
| select 列表 | `core/select/virtual.ts` + 5 个 list 部件 | 5 | **手写固定行高切片，未用 TanStack** |

共同重复的部分：滚动元素 ref、总高度 spacer、逐项包裹与位移、`getItemKey` 透传、滚动/测量时序、`scrollToIndex` 桥接。这部分在五框架里写了五遍，在四类形态里又写了四遍。

### 1.2 现存缺陷（迁移时必须一并修）

1. **select 首屏高度是猜的**：`viewport = { scrollTop: 0, height: 320 }`（五框架一致）。列表实际高度是 `max-h-[inherit]`，父级改高度后首屏渲染条数与真实可视区不一致；正确做法是挂载后测量，不是常量。
2. **select 虚拟化丢分组**：`groupSelectOptions(...)` 的结果在 `range` 存在时被绕过，分组标题不渲染，虚拟与非虚拟视觉不一致。
3. **键盘导航不跟随滚动**：`create-select-controller` 的 `moveActive` 只换 active 索引，没有任何 `scrollToIndex`。虚拟化后超过首屏的选项不在 DOM 里，高亮位置消失在窗口外，且无法通过 `aria-activedescendant` 定位。
4. **aria 计数错误**：`role="option"` 没有 `aria-setsize` / `aria-posinset`，虚拟化后读屏按 DOM 内条目数播报。
5. **table 虚拟只有 React**：另外四个框架的用户无法使用，属于能力缺口而非风格差异。

### 1.3 版本漂移（阻塞项）

五个包的 `package.json` 都写 `"latest"`，实测安装：

```
@tanstack/react-virtual  3.14.29
@tanstack/vue-virtual    3.13.55
@tanstack/svelte-virtual 3.13.55
@tanstack/solid-virtual  3.13.56
@tanstack/angular-virtual 6.1.15   ← 与其余大版本不同
@tanstack/virtual-core   3.19.14
```

在 `latest` 之上建抽象，等于把「今天恰好装到的版本」写进公共契约。

## 2. 目标与非目标

**目标**

- 一份滚动宿主 + spacer + 定位 + 测量 + 滚到指定项的实现，五框架各一份，形态一致。
- 消费者只描述数据规模与渲染，不复制几何计算。
- 修完 §1.2 的四个行为缺陷，并让非虚拟路径行为不变。
- 逻辑层可脱离内置 DOM 使用（select 的列表容器已带 `role="listbox"` 与自己的 `onScroll`，必须能只借逻辑）。

**非目标**

- 不做数据层：分组、树展开、表格 row model 仍由各自 core 负责。
- 不接管 `<table>` 行虚拟化：结构约束见 §5.3。
- 不做瀑布流布局计算：仍留在 `core/masonry/layout`。
- 不新建第二套虚拟状态：不重命名 TanStack 的 `VirtualItem`、`range`、`scrollOffset` 等概念（对齐 `table-primitive-design.md` 的原则）。
- 首期不做 UI 层 `VirtualList`：没有真实「直接使用」场景前，UI 组件只会变成第三个虚拟实现。

## 3. 分层设计

### 3.1 `core/virtual`：纯逻辑，零 DOM

```ts
// 直接复用 TanStack 类型，不重命名
export type { VirtualItem, ScrollToOptions, ScrollAlignment } from '@tanstack/virtual-core'

export interface VirtualViewportGeometry {
  direction?: 'ltr' | 'rtl' | undefined
  lanes?: number | undefined
  gap?: number | undefined
  columnWidth?: number | undefined
}

// 统一各形态的位移算法：线性 / 多列、LTR / RTL
export function resolveVirtualItemStyle(
  item: VirtualItem,
  geometry: VirtualViewportGeometry,
): { transform: string }

// 给 <table> 行虚拟用，替换 data-table 里手算的 top/bottom spacer
export function getVirtualSpacers(
  items: readonly VirtualItem[],
  totalSize: number,
): { top: number; bottom: number }

// key → index，服务 tree 的 scrollTo(key)、select 的 scrollToValue
export function findVirtualIndexByKey(
  count: number,
  key: (index: number) => unknown,
  target: unknown,
): number | undefined
```

规则：core 里只允许出现纯函数与类型，禁止 `ResizeObserver`、`window`、`requestAnimationFrame`。`core/select/virtual.ts` 删除，其职责由本层 + 视口层接管。

### 3.2 `primitive/virtual`：每框架一份

对外两个入口，同一组件族：

```tsx
// React 形态示例，其余框架按各自惯例表达
<VirtualViewport
  count={items.length}
  getItemKey={(index) => items[index]!.id}
  estimateSize={() => rowHeight}
  overscan={6}
  height={420}
  measure                    // 需要动态行高时开启
  scrollHost="scrollbar"     // 默认原 div；table 传 Scrollbar 宿主
  ref={viewportRef}          // scrollToIndex / scrollToKey / measure
>
  {(item, index, virtualItem) => <Row data={item} />}
</VirtualViewport>
```

```ts
// 只借逻辑：select / listbox 保留自己的容器与 role
const viewport = useVirtualViewport({
  count: options.length,
  getItemKey: (index) => options[index]!.value,
  estimateSize: () => itemHeight,
  overscan,
})

viewport.getVirtualItems()   // 渲染切片
viewport.getTotalSize()
viewport.scrollToIndex(index, { align: 'nearest' })
viewport.measureElement(el)  // 动态高度
```

内部分工固定为三层 DOM：滚动宿主（`overflow`）→ 总高度 spacer（`position: relative`）→ 逐项包裹（`absolute` + 位移）。`scrollHost` 用于注入 `ScrollbarRoot` 这类已有滚动条宿主，避免视口把样式统治权吃进来。

五框架表达，必须各自符合框架惯例，不做直译：

| 框架 | 渲染入口 | 逻辑入口 |
| --- | --- | --- |
| React | `VirtualViewport` + children render prop | `useVirtualViewport` |
| Vue | `<VirtualViewport>` + scoped slot | `useVirtualViewport`（composable，`ComputedRef` 选项） |
| Solid | `VirtualViewport` + children | `createVirtualViewport` |
| Svelte | `<VirtualViewport>` + snippet | `useVirtualViewport`（runes 内） |
| Angular | `VirtualViewport` 组件 + `ng-template` | `injectVirtualViewport`（signal 输入） |

### 3.3 与 `VirtualViewport` 相关的样式归属

- 类名模块：`components-styles/virtual`，导出 `virtualViewportClassName`、`virtualSpacerClassName`、`virtualItemClassName`。
- 默认样式只负责几何（`relative` / `absolute` / `w-full`），不写视觉；`className` / `style` 由消费者覆盖。
- 现有 `masonryVirtualViewportClassName`、`dataTableVirtualSpacerClassName` 逐步收敛到该模块，避免三处不同写法的 `relative w-full`。

## 4. 消费者改造路径

### P0-1 select（收益最高，风险可控）

五框架 `select-list` 改用 `useVirtualViewport`，删除 `core/select/virtual.ts`：

- 首帧测量：视口宽度/高度由 `ResizeObserver` 得到，移除常量 `320`。
- 分组 + 虚拟共存：把 `visibleOptions` 摊平成「分组标题项 + 选项项」序列再交给虚拟器，分组标题也是可测量的一项；不再在虚拟路径里丢弃 `groupSelectOptions`。
- 键盘跟随：active 索引变化时调 `scrollToIndex(activeIndex, { align: 'nearest' })`（`align: 'nearest'` 保证已在视口内不抖动）。
- `aria-setsize={total}` + `aria-posinset={index + 1}` 落在 `SelectItem`。
- `virtual` 选项从 `{ itemHeight, overscan }` 扩展为 `{ estimateSize | itemHeight, overscan }`，保留 `itemHeight` 作为便捷写法，避免破坏现有示例。

### P0-2 tree / masonry 内部委托

对外 API 与导出名不变（`TreeVirtualViewport`、`MasonryVirtualViewport`），内部改为 `VirtualViewport`：

- tree：`rowHeight` → `estimateSize`；`scrollTo(key)` 用 `findVirtualIndexByKey` 保留原有 `align`/`reveal` 语义。
- masonry：透传 `lanes`、`gap`、`measure`、`laneAssignmentMode`，RTL 位移交给 `resolveVirtualItemStyle`，布局计算仍走 `core/masonry/layout`。

这一步是「验证抽象是否够用」的验收点：如果 masonry 需要为此新增五个 prop，说明抽象边界画错了。

### P1 table

补齐 vue / solid / svelte / angular 的 `TableVirtualBody`（当前仅 React），内部统一走 `VirtualViewport`，`scrollHost` 传 `ScrollbarRoot`，行内 spacer 用 `getVirtualSpacers`（与 data-table 同一套方案）。

### P2 listbox 与其余列表类组件

`ListboxRoot` 增加 `virtual` 选项，由视口逻辑驱动切片；`auto-complete`、`tree-select`、`cascader`、`mentions`、`menu` 后续把自建列表收敛到 listbox 后自动获得虚拟能力。此步依赖先统一列表层，属于独立重构，不放进本次范围。

### P3 data-table `<table>` 行虚拟

保留 spacer 行方案，只把 `virtualTop / virtualBottom` 的手算换成 `getVirtualSpacers`，五框架同步。理由见 §5.3。

## 5. 关键取舍

### 5.1 为什么消费契约是 `count + render`，而不是传 `items`

传 `items` 会把「什么是项」交给视口决定，分组标题、树展开行、表格分组行都会被倒逼进视口；`count + getItemKey + render(index)` 把项的定义权留在消费者，视口只懂几何。这也是 select 分组、tree 扁平化能复用的前提。

### 5.2 为什么实现放框架包、不放 core

虚拟化必须与框架响应式共生：Angular 用 `injectVirtualizer` 拿 signal，Svelte 5 在 runes 里读，Vue 靠 `computed` 选项。core 只放纯函数，才能同时服务五个框架而不引入 DOM 与响应式假设。

### 5.3 为什么 `<table>` 行虚拟不套用同一组件

`<table>` 的行不能 `position: absolute`：会脱离列宽计算（`colgroup`/`table-layout`）、破坏粘性表头与 `rowSpan`。可行方案只有 spacer 行（`<tr aria-hidden>` 占位）。所以 table 只复用纯几何（`getVirtualSpacers`），不复用视口组件。强行统一会让 data-table 的列宽与固定列能力回退。

### 5.4 为什么 `scrollHost` 是注入而不是内置 Scrollbar

tree 用原生 `overflow-auto`，table 用 `ScrollbarRoot`（自定义滚动条）。视口若内置 Scrollbar，tree 的样式会被动改变；若内置原生滚动，table 失去自定义滚动条。注入是唯一不改变现有视觉的选择。

### 5.5 不新增依赖

五个适配器已在各框架包 `dependencies` 中；本方案只要求版本收敛，不引入新包。

## 6. 验证标准

1. 全仓 `grep -r "overscan\|getTotalSize\|translateY(\${virtualItem"` 只应命中 `primitive/virtual`（以及 data-table 对 core 纯函数的调用）。
2. select：自定义 `maxHeight` 下首屏条数正确；`group` + `virtual` 同时开启时分组标题可见；连按方向键 50 次后高亮项始终在视口内；`aria-setsize` 等于选项总数。
3. tree / masonry：改造前后同数据量下可见项数、滚动位置、`scrollTo` 结果一致；RTL 下 masonry 列序不变。
4. 五框架同场景（2000 项 + 动态高度 + 键盘）表现一致；每框架至少一个冒烟示例。
5. 单文件 ≤ 300 行；新增文件不出现任何品牌前缀名称。

## 7. 成本与风险

**成本**

- 代码：5 ×（视口组件 ≈ 120 行 + 逻辑层 ≈ 90 行）≈ 1000 行新增，替换约 700 行已有重复；短期净增，长期每个新列表组件省下一份实现。
- 文档：新 primitive 需要 `docs/api/primitive/virtual.json`、`docs/shared/src/virtual-manifest.ts`、`docs/content/components/virtual.mdx` 与五框架示例。这是本方案的主要成本，不是代码。
- 回归面：select / tree / masonry / table / data-table 的虚拟与非虚拟两条路径。

**风险**

| 风险 | 影响 | 应对 |
| --- | --- | --- |
| 适配器版本不齐（angular 6.x vs 3.x） | 抽象契约在某个框架上无法实现 | 先锁版本，再按框架适配层隔离 API 差异；实现前先跑通最小 `injectVirtualizer` 冒烟 |
| virtual-core 多实例 | 测量状态互相不认，动态高度错位 | `pnpm.overrides` 固定单一 `virtual-core` |
| Svelte 5 中 `measureElement` 时序 | 动态高度首帧跳动 | 冒烟示例覆盖动态高度，不靠默认值兜底 |
| masonry 需求倒逼视口加 prop | 抽象过度 | 以 "masonry 不需要新增超过 5 个 prop" 作为边界验收 |
| 文档与示例同步成本 | 新组件长期缺文档 | 与代码同 PR 提交，示例从 select 虚拟示例改写保持场景一致 |

## 8. 明确不建议做的事

- 不要建 UI 层万能 `VirtualList`，除非出现「用户直接渲染十万行」的真实诉求。
- 不要把分组、粘性、树展开塞进视口。
- 不要在 select 里保留第二条手写切片路径作为兼容分支——`core/select/virtual.ts` 应删除而非保留。
- 不要在没有锁定版本前先落抽象代码。
