<script lang="ts">
  import {
    sortableDemoClassNames as classNames,
    sortableDemoCssVariables,
    sortableDemoIds,
  } from "@fex-design/docs-shared/sortable-demo";
  import { Button } from "@fex-design/svelte/ui/button";
  import { Sortable } from "@fex-design/svelte/ui/sortable";
  import type { SortableItems } from "@fex-design/svelte/ui/sortable";

  let items = $state<string[]>([...sortableDemoIds]);
  let indigo = $state(false);

  function onChange(next: SortableItems) {
    items = [...(next as string[])];
  }
</script>

<div class={classNames.stack}>
  <div class={classNames.presetRow}>
    <Button variant="outlined" onclick={() => (indigo = !indigo)}
      >切换为{indigo ? "紫色" : "靛蓝"}主题</Button
    >
    <span class={classNames.presetValue}>
      当前：{indigo ? "靛蓝" : "紫色"}；变量从 Root 继承到 Item 与 Overlay。
    </span>
  </div>
  <Sortable
    {items}
    {onChange}
    style={sortableDemoCssVariables[indigo ? "indigo" : "violet"]}
    classNames={{ item: classNames.row }}
  />
  <p class={classNames.feedback}>拖动任一项，变量统一改变背景、边框、圆角与文字颜色。</p>
</div>

