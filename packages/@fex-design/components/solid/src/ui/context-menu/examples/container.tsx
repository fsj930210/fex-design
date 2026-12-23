import { ContextMenu } from '@fex-design/solid/ui/context-menu'
const items = [{ value: 'rename', label: '重命名' }, { value: 'copy', label: '复制' }]
export function ContextMenuContainerExample() { let container: HTMLDivElement | undefined; const popoverProps = { getPopupContainer: () => container ?? document.body }; return <div ref={container} class="relative p-8"><ContextMenu items={items} class="rounded border border-dashed p-8" popoverProps={popoverProps}>右键打开 容器菜单</ContextMenu></div> }


