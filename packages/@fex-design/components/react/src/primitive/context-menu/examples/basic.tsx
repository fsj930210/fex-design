import { useState } from 'react'
import { ContextMenuRoot, ContextMenuTrigger, ContextMenuContent } from '@fex-design/react/primitive/context-menu'
import { MenuItem } from '@fex-design/react/primitive/menu'

export function ContextMenuBasicExample() {
  const [value, setValue] = useState('尚未选择')
  return <div className="flex min-h-48 items-center justify-center p-6">
    <ContextMenuRoot menuProps={{ onActivate: (info) => setValue(info.value) }}>
      <ContextMenuTrigger>{(props) => <button {...props} className="rounded border border-dashed p-8">右键打开菜单</button>}</ContextMenuTrigger>
      <ContextMenuContent>
        <MenuItem value="rename">重命名</MenuItem>
        <MenuItem value="copy">复制</MenuItem>
        <MenuItem value="disabled" disabled>禁用项</MenuItem>
      </ContextMenuContent>
    </ContextMenuRoot>
    <output className="ml-4">最近操作：{value}</output>
  </div>
}
