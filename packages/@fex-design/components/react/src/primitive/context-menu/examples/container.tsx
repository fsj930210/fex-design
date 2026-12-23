import { ContextMenuContent, ContextMenuRoot, ContextMenuTrigger } from '@fex-design/react/primitive/context-menu'
import { PopoverPortal } from '@fex-design/react/primitive/popover'
import { MenuItem } from '@fex-design/react/primitive/menu'
import { useRef } from 'react'

export function ContextMenuPortalExample() {
  const container = useRef<HTMLDivElement>(null)
  return <div ref={container} className="relative p-8"><ContextMenuRoot popoverProps={{ getPopupContainer: () => container.current ?? document.body }}>
    <ContextMenuTrigger>{(props) => <button {...props} className="rounded border border-dashed p-8">右键打开 容器菜单</button>}</ContextMenuTrigger>
    <PopoverPortal><ContextMenuContent><MenuItem value="rename">重命名</MenuItem><MenuItem value="copy">复制</MenuItem></ContextMenuContent></PopoverPortal>
  </ContextMenuRoot></div>
}
