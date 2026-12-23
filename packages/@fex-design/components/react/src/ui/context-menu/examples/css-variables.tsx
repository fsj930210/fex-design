import type { CSSProperties } from 'react'
import { ContextMenu } from '@fex-design/react/ui/context-menu'
const items = [{ value: 'rename', label: '重命名' }, { value: 'copy', label: '复制' }]
export function ContextMenuCssVariablesExample() { return <div className="flex min-h-48 items-center justify-center p-6"><ContextMenu items={items} className="rounded border p-6" styles={{ content: { '--menu-item-height': '48px', '--menu-item-background': '#eff6ff', '--menu-item-hover-background': '#dbeafe', '--popover-padding': '8px' } as CSSProperties }}>右键打开</ContextMenu></div> }

