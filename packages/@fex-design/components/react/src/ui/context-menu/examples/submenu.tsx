import { ContextMenu } from '@fex-design/react/ui/context-menu'

const items = [
  { value: 'rename', label: '重命名' },
  { value: 'share', label: '分享', children: [{ value: 'copy-link', label: '复制链接' }, { value: 'send', label: '发送' }] },
]
export function ContextMenuSubmenuExample() { return <ContextMenu items={items} className="rounded border border-dashed p-8">右键打开菜单</ContextMenu> }

