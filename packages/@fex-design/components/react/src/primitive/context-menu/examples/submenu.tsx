import { ContextMenuContent, ContextMenuRoot, ContextMenuTrigger } from '@fex-design/react/primitive/context-menu'
import { MenuItem, SubMenu, SubMenuContent, SubMenuTrigger } from '@fex-design/react/primitive/menu'

export function ContextMenuSubmenuExample() {
  return <ContextMenuRoot>
    <ContextMenuTrigger>{(props) => <button {...props} className="rounded border border-dashed p-8">右键打开菜单</button>}</ContextMenuTrigger>
    <ContextMenuContent>
      <MenuItem value="rename">重命名</MenuItem>
      <SubMenu value="share">
        <SubMenuTrigger>分享</SubMenuTrigger>
        <SubMenuContent><MenuItem value="copy-link">复制链接</MenuItem><MenuItem value="send">发送</MenuItem></SubMenuContent>
      </SubMenu>
    </ContextMenuContent>
  </ContextMenuRoot>
}
