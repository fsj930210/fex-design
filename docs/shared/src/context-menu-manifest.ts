export const contextMenuExamples = {
  primitive: [
    { id: 'basic', title: '基础使用', description: '在目标区域右键打开菜单。', preserveTitle: true },
    { id: 'submenu', title: '子菜单', description: '在右键菜单中展开子菜单。', preserveTitle: true },
    { id: 'keyboard', title: '键盘操作', description: '使用键盘打开和操作右键菜单。', preserveTitle: true },
    { id: 'container', title: '自定义挂载元素', description: '将菜单内容挂载到浮层容器。', preserveTitle: true },
    { id: 'direction', title: 'LTR/RTL 对比', description: '对比左右文本方向下的菜单。', preserveTitle: true },
    { id: 'css-variables', title: 'CSS 变量', description: '演示复用 Popover 与 Menu 的 CSS 变量。', preserveTitle: true },
  ],
  ui: [
    { id: 'basic', title: '基础使用', description: '使用 UI ContextMenu 快捷组合。', preserveTitle: true },
    { id: 'submenu', title: '子菜单', description: '使用 UI ContextMenu 展开子菜单。', preserveTitle: true },
    { id: 'keyboard', title: '键盘操作', description: '使用键盘打开和操作 UI ContextMenu。', preserveTitle: true },
    { id: 'container', title: '自定义挂载元素', description: '在自定义区域中使用 UI ContextMenu。', preserveTitle: true },
    { id: 'direction', title: 'LTR/RTL 对比', description: '对比 UI ContextMenu 的左右文本方向。', preserveTitle: true },
    { id: 'css-variables', title: 'CSS 变量', description: '演示 UI ContextMenu 复用 Popover 与 Menu 的 CSS 变量。', preserveTitle: true },
    { id: 'semantic-styles', title: '结构化样式', description: '通过 UI ContextMenu 的公开结构区域定制菜单样式。', preserveTitle: true },
  ],
} as const
