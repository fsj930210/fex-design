import { ContextMenuContent, ContextMenuRoot, ContextMenuTrigger } from '@fex-design/solid/primitive/context-menu'
import { MenuItem } from '@fex-design/solid/primitive/menu'
export function ContextMenuKeyboardExample() { return <ContextMenuRoot><ContextMenuTrigger>{(p) => <button {...p.props} ref={p.ref} class="rounded border border-dashed p-8">聚焦后按 Shift + F10</button>}</ContextMenuTrigger><ContextMenuContent><MenuItem value="rename">重命名</MenuItem><MenuItem value="copy">复制</MenuItem></ContextMenuContent></ContextMenuRoot> }
