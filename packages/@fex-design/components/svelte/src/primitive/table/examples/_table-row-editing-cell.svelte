<script lang="ts">
  import { Button } from '@fex-design/svelte/ui/button'
  import { InputControl, InputRoot } from '@fex-design/svelte/primitive/input'
  import { SelectContent, SelectRoot, SelectTrigger } from '@fex-design/svelte/primitive/select'
  import { statusLabels, type RowEditingState } from './_table-editing-state'
  import { people, type TablePerson } from './_table-example-utils'

  let {
    field,
    row,
    value,
    state,
  }: {
    field: 'name' | 'department' | 'status' | 'actions'
    row: any
    value: any
    state: RowEditingState
  } = $props()

  const departmentOptions = [...new Set(people.map((person) => person.department))].map(
    (department) => ({ value: department, label: department }),
  )
  const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({
    value: value as TablePerson['status'],
    label,
  }))

  const draft = $derived(state.draft?.id === row.id ? state.draft : null)
</script>

{#if draft}
  {@const d = draft}
  {#if field === 'name'}
    <InputRoot value={d.name} onChange={(next) => state.update({ ...d, name: next })}>
      <InputControl autofocus aria-label="Edit name" />
    </InputRoot>
  {:else if field === 'department'}
    <SelectRoot
      options={departmentOptions}
      value={d.department}
      onChange={(next) => state.update({ ...d, department: String(next ?? '') })}
    >
      <SelectTrigger class="w-full" aria-label="Edit department" />
      <SelectContent />
    </SelectRoot>
  {:else if field === 'status'}
    <!-- 自定义编辑器：三个按钮组成的分段控件，点一下直接改整行草稿。 -->
    <div role="group" aria-label="Edit status" class="inline-flex gap-1">
      {#each statusOptions as option (option.value)}
        <Button
          variant={option.value === d.status ? 'solid' : 'outlined'}
          class="h-7 px-2 text-xs"
          aria-pressed={option.value === d.status}
          onclick={() => state.update({ ...d, status: option.value })}
        >
          {option.label}
        </Button>
      {/each}
    </div>
  {:else}
    <span class="inline-flex gap-1">
      <Button onclick={() => state.save()}>Save</Button>
      <Button variant="outlined" onclick={() => state.cancel()}>Cancel</Button>
    </span>
  {/if}
{:else if field === 'name' || field === 'department'}
  {String(value ?? '')}
{:else if field === 'status'}
  {statusLabels[value as TablePerson['status']] ?? ''}
{:else}
  <Button variant="outlined" onclick={() => state.edit(row.original)}>Edit row</Button>
{/if}
