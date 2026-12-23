import { createSignal } from 'solid-js'
import { ContextMenu } from '@fex-design/solid/ui/context-menu'
const items = [{ value: 'rename', label: '重命名' }, { value: 'copy', label: '复制' }, { value: 'disabled', label: '禁用项', disabled: true }]
export function ContextMenuBasicExample() { const [value, setValue] = createSignal('尚未选择'); return <div class="flex min-h-48 items-center justify-center p-6"><ContextMenu items={items} class="rounded border border-dashed p-8" menuProps={{ onActivate: (info) => setValue(info.value) }}>右键打开菜单</ContextMenu><output class="ml-4">最近操作：{value()}</output></div> }


