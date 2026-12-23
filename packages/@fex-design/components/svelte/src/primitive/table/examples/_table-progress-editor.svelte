<script lang="ts">
  import { Button } from '@fex-design/svelte/ui/button'

  let {
    value,
    commit,
    cancel,
  }: {
    value: unknown
    commit: (next: string | number) => void
    cancel: () => void
  } = $props()

  // 草稿只在进入编辑时初始化一次；任何组件接上 value / commit / cancel 就是一个单元格编辑器。
  // svelte-ignore state_referenced_locally -- 编辑器按需挂载，进入编辑时的 value 就是初始草稿。
  let draft = $state(Number(value) || 0)
  const step = (delta: number) => (draft = Math.min(100, Math.max(0, draft + delta)))
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -- 组合控件：键盘 Esc 取消、失焦提交，按 group 语义标注 -->
<div
  role="group"
  aria-label="Edit progress"
  class="inline-flex items-center gap-1"
  onfocusout={(event) => {
    // 焦点还在组内（从一个按钮跳到另一个）不算离开。
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) commit(draft)
  }}
  onkeydown={(event) => {
    // Enter 交给分组里的按钮自己触发，不在这里统一提交（否则会提交加/减之前的旧值）。
    if (event.key === 'Escape') cancel()
  }}
>
  <Button
    variant="outlined"
    class="h-6 w-6 px-0"
    aria-label="Decrease progress"
    onclick={() => step(-5)}
  >
    −
  </Button>
  <span class="w-10 text-center tabular-nums">{draft}%</span>
  <Button
    variant="outlined"
    class="h-6 w-6 px-0"
    aria-label="Increase progress"
    onclick={() => step(5)}
  >
    +
  </Button>
</div>
