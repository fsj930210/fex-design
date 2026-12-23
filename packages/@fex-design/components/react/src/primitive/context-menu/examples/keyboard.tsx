import { ContextMenuContent, ContextMenuRoot, ContextMenuTrigger } from '@fex-design/react/primitive/context-menu'
import { MenuItem } from '@fex-design/react/primitive/menu'

export function ContextMenuKeyboardExample() {
  return <ContextMenuRoot>
    <ContextMenuTrigger>{(props) => <button {...props} className="rounded border border-dashed p-8">聚焦后按 Shift + F10</button>}</ContextMenuTrigger>
    <ContextMenuContent><MenuItem value="rename">重命名</MenuItem><MenuItem value="copy">复制</MenuItem></ContextMenuContent>
  </ContextMenuRoot>
}
