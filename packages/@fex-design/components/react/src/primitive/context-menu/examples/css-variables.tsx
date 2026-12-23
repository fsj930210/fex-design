import type { CSSProperties } from 'react'
import { ContextMenuRoot, ContextMenuTrigger, ContextMenuContent } from '@fex-design/react/primitive/context-menu'
import { MenuItem } from '@fex-design/react/primitive/menu'

export function ContextMenuCssVariablesExample() {
  return <div className="flex min-h-48 items-center justify-center p-6"><ContextMenuRoot><ContextMenuTrigger>{(props) => <button {...props} className="rounded border p-6">右键打开</button>}</ContextMenuTrigger><ContextMenuContent style={{ '--menu-item-height': '48px', '--menu-item-background': '#eff6ff', '--menu-item-hover-background': '#dbeafe', '--popover-padding': '8px' } as CSSProperties}><MenuItem value="rename">重命名</MenuItem><MenuItem value="copy">复制</MenuItem></ContextMenuContent></ContextMenuRoot></div>
}
