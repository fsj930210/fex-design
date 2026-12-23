/** 把拖拽浮层挂到 document.body，避免被表格滚动容器 / overflow 裁剪。 */
export function portal(node: HTMLElement) {
  document.body.appendChild(node);
  return {
    destroy() {
      node.remove();
    },
  };
}
