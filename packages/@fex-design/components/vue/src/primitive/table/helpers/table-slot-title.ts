import { isVNode, Text, type Slots } from 'vue'

/**
 * 只有纯文本能安全当 `title`：插槽里的单个文本节点（编译后的 `{{ text }}` 或静态文本）取字符串，
 * 多节点、组件或带图标的内容返回 `undefined`，由调用方自己决定提示方式。
 */
export function getSlotTextTitle(slots: Slots): string | undefined {
  const nodes = slots.default?.() ?? []
  if (nodes.length !== 1) return undefined
  const node = nodes[0]
  if (typeof node === 'string') return node
  if (typeof node === 'number') return String(node)
  if (isVNode(node) && node.type === Text) {
    if (typeof node.children === 'string') return node.children
    if (typeof node.children === 'number') return String(node.children)
  }
  return undefined
}
