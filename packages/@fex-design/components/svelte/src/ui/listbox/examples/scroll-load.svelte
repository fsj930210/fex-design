<script lang="ts">
  import { Listbox } from "@fex-design/svelte/ui/listbox";

  const PAGE_SIZE = 20;
  const TOTAL = 100;

  function makeOptions(offset: number) {
    const count = Math.min(PAGE_SIZE, TOTAL - offset);
    return Array.from({ length: count }, (_, index) => ({
      value: offset + index,
      label: `项目 ${offset + index + 1}`,
    }));
  }

  let options = $state(makeOptions(0));
  let loading = $state(false);
  let hasMore = $derived(options.length < TOTAL);

  function handleScroll(
    event: Event & { currentTarget: EventTarget & HTMLDivElement },
  ) {
    if (!hasMore || loading) return;
    const el = event.currentTarget;
    if (el.scrollTop + el.clientHeight < el.scrollHeight - 40) return;
    loading = true;
    // 模拟请求下一页
    setTimeout(() => {
      options = [...options, ...makeOptions(options.length)];
      loading = false;
    }, 400);
  }
</script>

<div class="grid w-full max-w-md gap-3">
  <div class="max-h-72 overflow-auto" onscroll={handleScroll}>
    <Listbox {options} />
    {#if loading}
      <p class="py-2 text-center text-sm text-muted-foreground">加载中…</p>
    {/if}
    {#if !hasMore}
      <p class="py-2 text-center text-sm text-muted-foreground">
        已加载全部 {TOTAL} 项
      </p>
    {/if}
  </div>
</div>
