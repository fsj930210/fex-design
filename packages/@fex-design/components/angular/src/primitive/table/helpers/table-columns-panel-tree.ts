import type { TreeOptions, TreeVisibleItem, TreeKey } from '@fex-design/core/tree/types'
import type { PanelModel, PanelTreeNode } from './table-columns-panel-model'

export function buildPanelTreeOptions(
  model: PanelModel,
  features: TreeOptions<PanelTreeNode>['features'],
  expandedKeys: readonly TreeKey[],
  handlers: {
    onExpandedKeysChange: (keys: readonly TreeKey[]) => void
    onCheckedKeysChange: (keys: readonly TreeKey[]) => void
  },
): TreeOptions<PanelTreeNode> {
  return {
    treeData: model.treeData,
    features,
    expandedKeys,
    onExpandedKeysChange: (keys) => handlers.onExpandedKeysChange(keys),
    checkedKeys: model.checkedKeys,
    onCheckedKeysChange: (keys) => handlers.onCheckedKeysChange(keys),
  }
}

export function getPanelDragLabel(item: TreeVisibleItem<PanelTreeNode>) {
  return item.isLeaf ? `Drag ${String(item.key)}` : `Drag ${item.title}`
}

export function getPanelToggleLabel(item: TreeVisibleItem<PanelTreeNode>) {
  return item.isLeaf ? `Toggle ${String(item.key)}` : `Toggle ${item.title}`
}
