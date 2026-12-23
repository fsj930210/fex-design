import { useRef } from 'react'
import { ContextMenu } from '@fex-design/react/ui/context-menu'
const items = [{ value: 'rename', label: '重命名' }, { value: 'copy', label: '复制' }]
export function ContextMenuContainerExample() { const container = useRef<HTMLDivElement>(null); return <div ref={container} className="relative p-8"><ContextMenu items={items} className="rounded border border-dashed p-8" popoverProps={{ getPopupContainer: () => container.current ?? document.body }}>右键打开 容器菜单</ContextMenu></div> }

