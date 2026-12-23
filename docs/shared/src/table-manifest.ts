export const tableExamples = {
  primitive: [
    // 外观 / 展示
    {
      id: 'basic',
      order: 10,
      title: '基础用法',
      description: '使用 TanStack instance 和 Table 原子部件渲染数据。',
    },
    {
      id: 'presentation',
      order: 20,
      title: '展示状态',
      description:
        '普通数据、空数据（body 里一行跨所有列）、加载中（body 区覆盖层，用 Spinner，表头常驻）。',
    },
    {
      id: 'appearance',
      order: 30,
      title: '对齐与 hover',
      description: 'meta.align 让整列（含表头）对齐，hoverable={false} 关掉行 hover 底色。',
    },
    {
      id: 'border-striped',
      order: 40,
      title: '边框与斑马纹',
      description: 'border 画完整网格，striped 给偶数行加底色；两个开关在外部分别控制。',
    },
    {
      id: 'density',
      order: 50,
      title: '密度',
      description: 'density 一次改行高与内边距：sm 32px / md 40px（默认）/ lg 48px。',
    },
    {
      id: 'ellipsis',
      order: 60,
      title: '单元格省略',
      description:
        '列级 meta.ellipsis：超出列宽截断为 … 并补 title，表头同样可省略；{ title: false } 只截断不给提示。',
    },
    {
      id: 'sticky',
      order: 70,
      title: '页面级吸顶',
      description:
        'sticky.offsetHeader 让表头停在外层固定工具条下方；表格不自建滚动视口，滚动交给页面。',
    },
    {
      id: 'scroll',
      order: 80,
      title: '滚动区域',
      description: '通过 scroll.x / scroll.y 设定尺寸，表头吸顶、正文滚动。',
    },
    {
      id: 'scroll-to',
      order: 90,
      title: '命令式滚动',
      description:
        'TableRoot 的 ref 暴露 TableRootHandle.scrollTo，回顶、定位行、滚到最左 / 最右列。',
    },
    {
      id: 'scroll-load',
      order: 95,
      title: '滚动加载更多',
      description:
        'onScroll 触底追加数据（无限滚动），无分页器；触底阈值、去重与 hasMore 留在业务层。',
    },
    // 结构与数据展示
    {
      id: 'header-grouping',
      order: 100,
      title: '表头分组',
      description: '渲染嵌套列定义和 header groups。',
    },
    {
      id: 'grouping',
      order: 110,
      title: '行分组',
      description: '按部门分组，展示组内聚合平均值；展开收起用内置展开列的 chevron 按钮。',
    },
    {
      id: 'tree',
      order: 120,
      title: '树形数据',
      description:
        'children 字段 + getSubRows 自动成树：默认只展开第一层、展开列自动插入到最前、按 row.depth 缩进。',
    },
    {
      id: 'expansion',
      order: 130,
      title: '行展开',
      description:
        '使用 expand column factory 和子行；按 row.depth 逐层缩进展开列与 Name 列，展示分组/固定之外的树形层级规则。',
    },
    {
      id: 'nested-table',
      order: 140,
      title: '嵌套表格',
      description: '在展开行中渲染子表格。',
    },
    {
      id: 'merged-cells',
      order: 150,
      title: '行/列合并',
      description:
        '通过 rowSpan 和 colSpan 合并表头与单元格；开启 border 网格与 striped 斑马纹，让合并边界清晰可见。',
    },
    {
      id: 'summary',
      order: 160,
      title: '合计行',
      description:
        'TableFooter + TableRow 表达合计行：sticky 吸在滚动区底部，固定列的合计单元格跟随 pin 偏移。',
    },
    // 数据操作（双模式）
    {
      id: 'sorting',
      order: 170,
      title: '排序',
      description: '默认三态箭头、icon 传对象或函数自定义、工具栏切换单列 / 多列（多列点击追加，无需 Shift）。',
    },
    {
      id: 'filtering',
      order: 180,
      title: '筛选',
      description:
        'input / radio-select / checkbox-select / custom 四种 meta.filter，筛选后漏斗图标变为实心；input 输入时实时过滤、Enter 收起，custom 面板回调含 close，可主动收起浮层。',
    },
    {
      id: 'global-filter',
      order: 190,
      title: '全局筛选',
      description:
        '一个搜索框驱动 setGlobalFilter 同时匹配所有列；全局筛选与列筛选共用 manualFiltering。',
    },
    {
      id: 'facet',
      order: 200,
      title: '分面',
      description:
        'getFacetedUniqueValues 给出每个选项随筛选变化的实时计数，getFacetedMinMaxValues 给出数值区间。',
    },
    {
      id: 'pagination',
      order: 210,
      title: '分页',
      description:
        '前端分页：总数、页码、每页条数、快捷跳转都由 Pagination Primitive 驱动 TanStack pagination state。',
    },
    {
      id: 'server-interaction',
      order: 220,
      title: '服务端交互',
      description:
        '所有交互走受控 state + onXxxChange：回调里算出变化的字段并 console.log，演示在哪里接后端请求。',
    },
    // 选择
    {
      id: 'selection',
      order: 230,
      title: '行选择',
      description:
        'rowSelection 组直接配置选择列：checkbox / radio、逐行禁选（getCheckboxProps 给提示文案）、隐藏表头全选、受控 keys。',
    },
    {
      id: 'row-number',
      order: 240,
      title: '序号列',
      description:
        'createRowNumberColumn 生成序号列：scope 为 page（默认，每页从 1 重新数）或 all（跨页连续），排序筛选后按显示顺序重排。',
    },
    {
      id: 'cell-selection',
      order: 250,
      title: '单元格选区',
      description:
        'cellSelectionFeature 提供 cell.getIsSelected() / getSelectedCellRangesData() 只读状态，选中高亮按需接线。',
    },
    // 固定（相邻）
    {
      id: 'column-pinning',
      order: 260,
      title: '列固定',
      description: '固定首列 Name，其余列横向滚动。',
    },
    {
      id: 'column-pinning-grouped',
      order: 270,
      title: '分组表头固定列',
      description:
        '固定列本身是分组列：Identity 分组下 Name 固定、Department 不固定，分组表头跨固定区渲染。',
    },
    {
      id: 'row-pinning',
      order: 280,
      title: '行固定',
      description: '顶部固定两行、底部固定一行，竖向滚动时保持不动。',
    },
    // 列布局 / 显隐 / 顺序 / 菜单
    {
      id: 'sizing',
      order: 290,
      title: '列宽调整',
      description: '拖动表头分割线调整列宽；可切换 onChange / onEnd 提交时机，双击分割线重置。',
    },
    {
      id: 'visibility',
      order: 300,
      title: '列显隐',
      description:
        '分组表头 + 树形 Columns Panel；父节点三态勾选并可折叠，只显示显隐，不显示排序把手和 Reset order。',
    },
    {
      id: 'ordering',
      order: 310,
      title: '列顺序',
      description:
        '分组表头 + 分组 Columns Panel；分组行与列都有把手，拖分组整组移动、拖列单列移动；不显示显隐勾选。',
    },
    {
      id: 'column-menu',
      order: 320,
      title: '列菜单',
      description:
        'TableColumnMenu 点击触发；面板内容走策略注册表，自定义项只需注册一条 { key, render }。',
    },
    {
      id: 'column-context-menu',
      order: 330,
      title: '表头右键菜单',
      description:
        '右键整块表头弹出 TableColumnContextMenu：排序、固定、左右移动、显隐子菜单、Autosize 与重置。',
    },
    // 拖拽（相邻）
    {
      id: 'column-dnd',
      order: 340,
      title: '列拖拽',
      description:
        '表头与 Columns 面板拖拽排序；拖拽中用 previewItems 实时重排整表（表头+表体），整列真实内容跟随鼠标作为预览，演示分组连续、固定区不跨区、分组+固定同时存在时的规则。',
    },
    {
      id: 'group-dnd',
      order: 350,
      title: '分组拖拽',
      description:
        '把分组作为整体拖拽单元：Identity / Metrics 各带两个叶列跟独立列交换，分组表头是唯一把手、表头表体同步飞；开关可切换为每列独立拖拽。',
    },
    {
      id: 'row-dnd',
      order: 360,
      title: '行拖拽',
      description:
        '行拖拽排序；拖拽中用 previewItems 实时重排整行，整行真实内容跟随鼠标作为预览，演示同父同层、top/bottom 固定区以及分组+固定的排序规则。',
    },
    {
      id: 'cross-table-row-dnd',
      order: 370,
      title: '跨表行拖拽',
      description:
        '两个表共享一个 sortable 实例，每个表是一个容器；跨表拖动复用 sortable 多容器机制，无需新的拖拽算法。',
    },
    // 编辑
    {
      id: 'cell-editing',
      order: 380,
      title: '单元格编辑',
      description:
        '每列挂不同编辑器：Input 失焦提交、Select 选中即提交、自定义组合控件焦点离开提交。',
    },
    {
      id: 'row-editing',
      order: 390,
      title: '行编辑',
      description: '整行草稿混排 Input、Select 和自定义分段控件，Save 统一提交。',
    },
    // 虚拟化
    { id: 'virtual', order: 400, title: '虚拟化', description: '使用 TanStack Virtual viewport 虚拟化行。' },
    {
      id: 'virtual-columns',
      order: 405,
      title: '列虚拟化',
      description:
        '列宽确定 + 横向滚动；UI 层 virtual={{ columns: true }} 开启列轴虚拟化，只渲染横向可视区间的列。',
    },
    // 固定尾部
    {
      id: 'direction',
      order: 410,
      title: 'LTR 与 RTL',
      description: '外层 dir 切换，列对齐与固定列偏移走 CSS 逻辑属性自动镜像。',
    },
    {
      id: 'css-variables',
      order: 420,
      title: 'CSS 变量',
      description:
        '在容器上覆盖 --table-row-height、--table-border-color、--table-header-background 等变量，默认值即原硬编码值。',
    },
  ],
  ui: [
    // 外观 / 展示
    {
      id: 'basic',
      order: 10,
      title: '基础用法',
      description: '传入 data、columns 与 TanStack options，最短写法渲染表格。',
    },
    {
      id: 'presentation',
      order: 20,
      title: '展示状态',
      description: '普通数据、空数据与加载中三种 body 状态，表头保持常驻。',
    },
    {
      id: 'appearance',
      order: 30,
      title: '对齐与 hover',
      description: 'meta.align 让整列对齐，hoverable={false} 关掉行 hover 底色。',
    },
    {
      id: 'border-striped',
      order: 40,
      title: '边框与斑马纹',
      description: 'border 画完整网格，striped 给偶数行加底色。',
    },
    {
      id: 'density',
      order: 50,
      title: '密度',
      description: 'density 一次改行高与内边距：sm 32px / md 40px / lg 48px。',
    },
    {
      id: 'ellipsis',
      order: 60,
      title: '单元格省略',
      description: '列级 meta.ellipsis：超宽截断并补 title，表头同样生效。',
    },
    {
      id: 'sticky',
      order: 70,
      title: '页面级吸顶',
      description: 'sticky.offsetHeader 让表头停在外层固定工具条下方。',
    },
    {
      id: 'scroll',
      order: 80,
      title: '滚动区域',
      description: '通过 scroll.x / scroll.y 设定尺寸，表头吸顶、正文滚动。',
    },
    {
      id: 'scroll-to',
      order: 90,
      title: '命令式滚动',
      description: '组件 ref 暴露 TableHandle.scrollTo，回顶、定位行与列。',
    },
    {
      id: 'scroll-load',
      order: 95,
      title: '滚动加载更多',
      description: 'onScroll 触底追加数据，无分页器；触底阈值与 hasMore 是业务判断。',
    },
    // 结构与数据展示
    {
      id: 'header-grouping',
      order: 100,
      title: '表头分组',
      description: '嵌套列定义渲染多级表头，列宽与固定规则仍由 Table 统一管理。',
    },
    {
      id: 'grouping',
      order: 110,
      title: '数据分组',
      description:
        'TanStack 分组行模型 + Table 渲染；分组行展开、聚合值与缩进行都由 props/cell 表达。',
    },
    {
      id: 'tree',
      order: 120,
      title: '树形数据',
      description:
        'children 字段 + getSubRows 自动成树：默认只展开第一层、展开列自动插入到最前、按 row.depth 缩进。',
    },
    {
      id: 'expansion',
      order: 130,
      title: '行展开',
      description: 'expandable 展开明细行，按 row.depth 逐层缩进。',
    },
    {
      id: 'nested-table',
      order: 140,
      title: '嵌套表格',
      description: '在行内容里渲染另一个 UI Table，展示主子表组合。',
    },
    {
      id: 'merged-cells',
      order: 150,
      title: '行/列合并',
      description: '列 meta.span 合并静态表头，onCell 表达数据单元格的 rowSpan / colSpan。',
    },
    {
      id: 'summary',
      order: 160,
      title: '合计行',
      description: '通过 footer 配置渲染合计行，支持吸底与固定列偏移。',
    },
    // 数据操作（双模式）
    {
      id: 'sorting',
      order: 170,
      title: '排序',
      description: '列定义里组合 TableColumnSortButton，默认三态箭头，icon 可传对象或函数自定义，工具栏切换单列 / 多列。',
    },
    {
      id: 'filtering',
      order: 180,
      title: '筛选',
      description: 'meta.filter 四种类型与列定义里组合 TableColumnFilterPanel。',
    },
    {
      id: 'global-filter',
      order: 190,
      title: '全局筛选',
      description: '一个搜索框驱动 setGlobalFilter 同时匹配所有列，作为 toolbar 挂进 Table。',
    },
    {
      id: 'facet',
      order: 200,
      title: '分面',
      description: 'getFacetedUniqueValues / getFacetedMinMaxValues 给出实时计数与数值区间。',
    },
    {
      id: 'pagination',
      order: 210,
      title: '分页',
      description: 'pagination：受控分页状态、每页条数与快捷跳转。',
    },
    {
      id: 'server-interaction',
      order: 220,
      title: '服务端交互',
      description: '所有交互走受控 state + onXxxChange，在回调里接后端请求。',
    },
    // 选择
    {
      id: 'selection',
      order: 230,
      title: '行选择',
      description: 'selectable 的 checkbox / radio、逐行禁选与隐藏表头全选。',
    },
    {
      id: 'row-number',
      order: 240,
      title: '序号列',
      description: 'rowNumber：表头默认「序号」、scope 当页/全量，与分页、选择列组合。',
    },
    {
      id: 'cell-selection',
      order: 250,
      title: '单元格选区',
      description: 'onCell 读取 cell.getIsSelected() 给选中单元格加高亮。',
    },
    // 固定（相邻）
    {
      id: 'column-pinning',
      order: 260,
      title: '列固定',
      description: '列定义 pin 首列 Name，Table 负责固定偏移与横向滚动。',
    },
    {
      id: 'column-pinning-grouped',
      order: 270,
      title: '分组表头固定列',
      description:
        '固定列本身是分组列：Identity 分组下 Name 固定、Department 不固定，分组表头跨固定区渲染。',
    },
    {
      id: 'row-pinning',
      order: 280,
      title: '行固定',
      description: 'rowPinningFeature 驱动固定行，Table 负责吸顶/吸底与滚动区偏移。',
    },
    // 列布局 / 显隐 / 顺序 / 菜单
    {
      id: 'sizing',
      order: 290,
      title: '列宽调整',
      description: '拖动表头分割线调整列宽，切换 onChange / onEnd 提交时机。',
    },
    {
      id: 'visibility',
      order: 300,
      title: '列显隐',
      description: '通过 TableColumnsPanel 树形面板控制分组与叶列的显隐。',
    },
    {
      id: 'ordering',
      order: 310,
      title: '列顺序',
      description: '通过 TableColumnsPanel 拖拽分组与列，改变列顺序。',
    },
    {
      id: 'column-menu',
      order: 320,
      title: '列菜单',
      description: '通过 onHeaderCell 挂 TableColumnMenu，面板内容走策略注册表。',
    },
    {
      id: 'column-context-menu',
      order: 330,
      title: '表头右键菜单',
      description:
        '右键整块表头弹出 TableColumnContextMenu：排序、固定、左右移动、显隐子菜单、Autosize 与重置。',
    },
    // 拖拽（相邻）
    {
      id: 'column-dnd',
      order: 340,
      title: '列拖拽',
      description: '拖拽表头与 Columns 面板，浮层预览整列，保留分组和固定规则。',
    },
    {
      id: 'group-dnd',
      order: 350,
      title: '分组拖拽',
      description: '把分组作为整体拖拽单元，表头和表体同步排序。',
    },
    {
      id: 'row-dnd',
      order: 360,
      title: '行拖拽',
      description: '拖拽行排序，浮层预览整行，保留固定区与层级规则。',
    },
    {
      id: 'cross-table-row-dnd',
      order: 370,
      title: '跨表行拖拽',
      description: '两个表共享一个 sortable 实例，跨表拖动复用多容器机制。',
    },
    // 编辑
    {
      id: 'cell-editing',
      order: 380,
      title: '单元格编辑',
      description: '在 cell 渲染函数里挂 UI Input / Select 编辑器，失焦或选中即提交。',
    },
    {
      id: 'row-editing',
      order: 390,
      title: '行编辑',
      description: '整行草稿混排 UI Input / Select，Save 统一提交。',
    },
    // 虚拟化
    { id: 'virtual', order: 400, title: '虚拟化', description: 'virtual 与组件 ref 句柄：1000 行只渲染可视区，并命令式定位。' },
    {
      id: 'virtual-columns',
      order: 405,
      title: '列虚拟化',
      description: 'virtual={{ columns: true }} 开启列轴虚拟化，只渲染横向可视区间的列。',
    },
    // 固定尾部
    {
      id: 'direction',
      order: 410,
      title: 'LTR 与 RTL',
      description: '外层 dir 切换，列对齐与固定列偏移走 CSS 逻辑属性自动镜像。',
    },
    {
      id: 'css-variables',
      order: 420,
      title: 'CSS 变量',
      description: '在容器上覆盖 --table-* 变量，默认值即原硬编码值。',
    },
    {
      id: 'semantic-styles',
      order: 430,
      title: '结构化样式',
      description: '用 classNames 与 styles 覆盖 head、row、cell 等语义部件。',
    },
  ],
} as const
