<script lang="ts">
  import {
    ListboxRoot,
    ListboxItem,
    ListboxItemIndicator,
    ListboxItemLabel,
  } from "@fex-design/svelte/primitive/listbox";

  interface Option {
    value: string;
    label: string;
    description: string;
  }

  const contentOptions: Option[] = [
    { value: "content", label: "自定义内容", description: "条目内部结构完全自由组合" },
    { value: "plain", label: "对照条目", description: "同一结构作用于所有条目" },
  ];

  const indicatorOptions: Option[] = [
    { value: "indicator", label: "自定义标记", description: "子元素用星形替换勾选图标" },
    { value: "plain", label: "对照条目", description: "同样使用自定义标记" },
  ];

  const noneOptions: Option[] = [
    { value: "none", label: "移除标记", description: "不渲染 ListboxItemIndicator，选中只保留底色" },
    { value: "plain", label: "对照条目", description: "同样没有标记" },
  ];
</script>

<div class="grid w-full max-w-md gap-3">
  <section class="grid gap-2">
    <p class="text-sm text-muted-foreground">自定义内容</p>
    <ListboxRoot selectable defaultValue="content">
      {#each contentOptions as option (option.value)}
        <ListboxItem value={option.value}>
          <ListboxItemLabel>
            <span class="block truncate">{option.label}</span>
            <span class="block text-xs font-normal text-muted-foreground">{option.description}</span>
          </ListboxItemLabel>
          <ListboxItemIndicator />
        </ListboxItem>
      {/each}
    </ListboxRoot>
  </section>
  <section class="grid gap-2">
    <p class="text-sm text-muted-foreground">自定义标记</p>
    <ListboxRoot selectable defaultValue="indicator">
      {#each indicatorOptions as option (option.value)}
        <ListboxItem value={option.value}>
          <ListboxItemLabel>
            <span class="block truncate">{option.label}</span>
            <span class="block text-xs font-normal text-muted-foreground">{option.description}</span>
          </ListboxItemLabel>
          <ListboxItemIndicator>
            <svg viewBox="0 0 24 24" class="fill-current">
              <path
                d="m12 3 2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z"
              />
            </svg>
          </ListboxItemIndicator>
        </ListboxItem>
      {/each}
    </ListboxRoot>
  </section>
  <section class="grid gap-2">
    <p class="text-sm text-muted-foreground">移除标记</p>
    <ListboxRoot selectable defaultValue="none">
      {#each noneOptions as option (option.value)}
        <ListboxItem value={option.value}>
          <ListboxItemLabel>
            <span class="block truncate">{option.label}</span>
            <span class="block text-xs font-normal text-muted-foreground">{option.description}</span>
          </ListboxItemLabel>
        </ListboxItem>
      {/each}
    </ListboxRoot>
  </section>
</div>
