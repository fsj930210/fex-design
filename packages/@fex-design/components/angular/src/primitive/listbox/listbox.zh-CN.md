# Angular Primitive Listbox

带样式、可自由组合的 Listbox 原子部件。选中状态统一由 `@fex-design/core/selection` 持有；ListboxItem 自己声明 `value` 与 `disabled`，ListboxRoot 不解析条目数据。

## 导入

从 @fex-design/angular/primitive/listbox 导入 ListboxRoot、ListboxItem、ListboxItemIndicator、ListboxGroup 和 ListboxGroupLabel。

## API

ListboxRoot 管理 value、defaultValue、multiple、disabled、orientation、variant 与 change 输出。ListboxItem 接收 value、disabled 与 select 输出，条目内容由调用方自由组合。ListboxItemIndicator 承载选中标记，默认是勾选图标，仅在选中时显示。ListboxGroup 与 ListboxGroupLabel 为条目分组。ListboxList 是数据驱动列表部件：接收 normalizeListboxOptions 生成的归一化分组；传 virtual={{ itemHeight, overscan }} 后数据量大时只挂载可视区行；renderItem(option, { posinset, setsize }) 提供每行内容（Vue 为 #item slot，Svelte 为 renderItem snippet，Angular 为 rowTemplate）。

## 选中模式

- Listbox 默认为纯展示列表：条目渲染 role="listitem"，选中、键盘导航与标记全部关闭；传 selectable 开启选中、传 checkable 开启勾选，两者相互独立、互不隐含，任一开启列表即进入可交互形态。
- ListboxRoot 传 checkable 后 checkbox 呈现在条目文案之前（勾选隐含多选，无需同时传 selectable），勾选行不再叠加选中底色——状态由 checkbox 表达；数据驱动的 ListboxList 内置带半选态的全选行，列表聚焦时按 Ctrl+A 全选。
- 在条目内组合 ListboxItemIndicator：checkable 时它渲染与条目选中状态绑定的 checkbox，否则渲染对勾标记。

## 虚拟滚动

    itemHeight 是每行固定高度，overscan 是视窗外预渲染行数（默认 4）。开启 virtual 时滚动容器有最大高度限制。

部件通过属性选择器使用：div[listboxRoot]、div[listboxItem]、span[listboxItemIndicator]、div[listboxGroup] 和 div[listboxGroupLabel]。

change 输出携带 [value, meta]；首参在单选时是标量、多选时是数组。ListboxChangeMeta 携带 selectedValues、previousSelectedValues 与 changedValues。

## 无障碍

ListboxRoot 渲染 role="listbox" 并输出 aria-multiselectable 与 aria-orientation。声明式组合时每个 ListboxItem 渲染 role="option"、aria-selected 与 aria-disabled，可 Tab 聚焦并用 Enter 或空格选中。使用数据驱动的 ListboxList 时，Root 成为唯一 Tab 停靠点（tabIndex=0），通过 aria-activedescendant 指向 active 条目：方向键移动 active（横向为左右键），Home/End 跳到两端，Enter/空格选中；虚拟模式下 active 条目自动滚动到可视区。没有可见标题时请给 ListboxRoot 一个可访问名称。
