<script lang="ts">
  import { Button } from '@fex-design/svelte/ui/button'
  import { InputControl, InputRoot } from '@fex-design/svelte/primitive/input'
  import { SelectContent, SelectRoot, SelectTrigger } from '@fex-design/svelte/primitive/select'
  import ProgressEditor from './_table-progress-editor.svelte'
  import {
    formatEditorValue,
    statusLabels,
    type CellEditingState,
    type EditableField,
    type EditorValue,
  } from './_table-editing-state'

  let {
    row,
    field,
    value,
    state,
  }: {
    row: any
    field: EditableField
    value: EditorValue
    state: CellEditingState
  } = $props()

  const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({ value, label }))
  const editing = $derived.by(() => {
    const current = state.editing
    return current !== null && current.id === row.id && current.field === field
  })
  const commit = (next: EditorValue) => state.commit(row.id, field, next)
  const cancel = () => state.cancel()
</script>

{#if editing}
  {#if field === 'name'}
    <!-- 输入框编辑器：回车或失焦提交，Esc 放弃。 -->
    <InputRoot defaultValue={String(value ?? '')}>
      <InputControl
        autofocus
        aria-label="Edit name"
        onblur={(event) => commit(event.currentTarget.value)}
        onkeydown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
          if (event.key === 'Escape') cancel()
        }}
      />
    </InputRoot>
  {:else if field === 'status'}
    <!-- 下拉编辑器：选中即提交；下拉关掉却没选，按放弃处理。 -->
    <SelectRoot
      options={statusOptions}
      value={String(value ?? '')}
      defaultOpen
      onChange={(next) => commit(String(next ?? ''))}
      onOpenChange={(open) => {
        if (!open) cancel()
      }}
    >
      <SelectTrigger class="w-full" aria-label="Edit status" />
      <SelectContent />
    </SelectRoot>
  {:else}
    <ProgressEditor value={value} {commit} {cancel} />
  {/if}
{:else}
  <Button variant="text" class="h-auto px-0 text-inherit" onclick={() => state.edit(row.id, field)}>
    {formatEditorValue(field, value)}
  </Button>
{/if}
