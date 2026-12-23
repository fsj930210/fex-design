/** 把浮层节点挂到 body：避免被表格滚动容器裁切，也避免祖先 transform 改变 fixed 定位的包含块。 */
export function portal(node: HTMLElement) {
  document.body.appendChild(node)
  return {
    destroy() {
      node.remove()
    },
  }
}
