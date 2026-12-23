<script lang="ts">
  import { Button } from "@fex-design/svelte/ui/button";
  import { Input } from "@fex-design/svelte/ui/input";
  import { Select } from "@fex-design/svelte/ui/select";
  import type { TablePerson } from "./_table-example-utils";

  type EditableField = "name" | "status" | "progress";
  type EditorValue = TablePerson[EditableField];

  const statusLabels: Record<TablePerson["status"], string> = {
    active: "Active",
    paused: "Paused",
    invited: "Invited",
  };
  const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({ value, label }));

  let {
    field,
    value,
    editing,
    onStart,
    commit,
    cancel,
  }: {
    field: EditableField;
    value: EditorValue;
    editing: boolean;
    onStart: () => void;
    commit: (next: EditorValue) => void;
    cancel: () => void;
  } = $props();

  // 自定义进度编辑器：本地草稿，失焦（焦点离开整个分组）才提交。
  let draft = $state(0);
  $effect(() => {
    if (editing) draft = Number(value) || 0;
  });

  function formatValue() {
    if (field === "progress") return `${String(value ?? "")}%`;
    if (field === "status") {
      return statusLabels[value as TablePerson["status"]] ?? String(value ?? "");
    }
    return String(value ?? "");
  }

  function step(delta: number) {
    draft = Math.min(100, Math.max(0, draft + delta));
  }
</script>

{#if !editing}
  <Button variant="text" class="h-auto px-0 text-inherit" onclick={onStart}>
    {formatValue()}
  </Button>
{:else if field === "name"}
  <!-- 输入框编辑器：回车或失焦提交，Esc 放弃。 -->
  <Input
    defaultValue={String(value ?? "")}
    autofocus
    aria-label="Edit name"
    onblur={(event) => commit(event.currentTarget.value)}
    onkeydown={(event) => {
      if (event.key === "Enter") event.currentTarget.blur();
      if (event.key === "Escape") cancel();
    }}
  />
{:else if field === "status"}
  <!-- 下拉编辑器：进入编辑直接展开，选中即提交；关闭却没选按放弃处理。 -->
  <Select
    class="w-full"
    options={statusOptions}
    value={String(value ?? "")}
    popoverProps={{
      defaultOpen: true,
      onOpenChange: (open) => {
        if (!open) cancel();
      },
    }}
    onChange={(next) => commit(String(next ?? ""))}
  />
{:else}
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div
    role="group"
    aria-label="Edit progress"
    class="inline-flex items-center gap-1"
    onfocusout={(event) => {
      // 焦点还在组内（从一个按钮跳到另一个）不算离开。
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) commit(draft);
    }}
    onkeydown={(event) => {
      // Enter 交给分组里的按钮自己触发；Esc 放弃编辑。
      if (event.key === "Escape") cancel();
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
{/if}
