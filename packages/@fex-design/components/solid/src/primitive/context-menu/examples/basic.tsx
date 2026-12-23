import { createSignal } from 'solid-js'
import { ContextMenuRoot, ContextMenuTrigger, ContextMenuContent } from '@fex-design/solid/primitive/context-menu'
import { MenuItem } from '@fex-design/solid/primitive/menu'

export function ContextMenuBasicExample() {
  const [value, setValue] = createSignal('尚未选择')
  return <div class="flex min-h-48 items-center justify-center p-6">
    <ContextMenuRoot menuProps={{ onActivate: (info) => setValue(info.value) }}>
      <ContextMenuTrigger>{(slot) => <button {...slot.props} ref={slot.ref} class="rounded border border-dashed p-8">右键打开菜单</button>}</ContextMenuTrigger>
      <ContextMenuContent>
        <MenuItem value="rename">重命名</MenuItem>
        <MenuItem value="copy">复制</MenuItem>
        <MenuItem value="disabled" disabled>禁用项</MenuItem>
      </ContextMenuContent>
    </ContextMenuRoot>
    <output class="ml-4">最近操作：{value()}</output>
  </div>
}
