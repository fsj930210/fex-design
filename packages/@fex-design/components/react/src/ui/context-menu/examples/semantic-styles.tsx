import { ContextMenu } from '@fex-design/react/ui/context-menu'
const items = [{ value: 'rename', label: '重命名' }, { value: 'copy', label: '复制' }, { value: 'disabled', label: '禁用项', disabled: true }]
export function ContextMenuSemanticStylesExample() { return <div className="flex min-h-48 items-center justify-center p-6"><ContextMenu items={items} className="rounded border border-dashed p-8" classNames={{ item: 'font-semibold hover:bg-blue-200' }} styles={{ item: { color: '#172554', backgroundColor: '#eff6ff' } }}>右键打开菜单</ContextMenu></div> }

