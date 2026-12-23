<script lang="ts">
  import { Button } from "@fex-design/svelte/ui/button";
  import { Input } from "@fex-design/svelte/ui/input";
  import { Select } from "@fex-design/svelte/ui/select";
  import { people, type TablePerson } from "./_table-example-utils";

  const departmentOptions = [...new Set(people.map((person) => person.department))].map(
    (department) => ({ value: department, label: department }),
  );
  const statusOptions: { value: TablePerson["status"]; label: string }[] = [
    { value: "active", label: "Active" },
    { value: "paused", label: "Paused" },
    { value: "invited", label: "Invited" },
  ];
  const statusLabels = new Map(statusOptions.map((option) => [option.value, option.label]));

  let {
    field,
    value,
    rowId,
    draft,
    onDraftChange,
    onSave,
    onCancel,
    onEdit,
  }: {
    field: "name" | "department" | "status" | "actions";
    value: unknown;
    rowId: string;
    draft: TablePerson | null;
    onDraftChange: (next: TablePerson) => void;
    onSave: () => void;
    onCancel: () => void;
    onEdit: () => void;
  } = $props();

  const activeDraft = $derived(draft && draft.id === rowId ? draft : null);
</script>

{#if field === "name"}
  {#if activeDraft}
    {@const current = activeDraft}
    <Input
      value={current.name}
      autofocus
      aria-label="Edit name"
      oninput={(event) => onDraftChange({ ...current, name: event.currentTarget.value })}
    />
  {:else}
    {String(value ?? "")}
  {/if}
{:else if field === "department"}
  {#if activeDraft}
    {@const current = activeDraft}
    <Select
      class="w-full"
      options={departmentOptions}
      value={current.department}
      onChange={(next) => onDraftChange({ ...current, department: String(next ?? "") })}
    />
  {:else}
    {String(value ?? "")}
  {/if}
{:else if field === "status"}
  {#if activeDraft}
    {@const current = activeDraft}
    <!-- 自定义编辑器：三个按钮组成的分段控件，点一下直接改整行草稿。 -->
    <div role="group" aria-label="Edit status" class="inline-flex gap-1">
      {#each statusOptions as option (option.value)}
        <Button
          variant={option.value === current.status ? "solid" : "outlined"}
          class="h-7 px-2 text-xs"
          aria-pressed={option.value === current.status}
          onclick={() => onDraftChange({ ...current, status: option.value })}
        >
          {option.label}
        </Button>
      {/each}
    </div>
  {:else}
    {statusLabels.get(value as TablePerson["status"]) ?? ""}
  {/if}
{:else if activeDraft}
  <span class="inline-flex gap-1">
    <Button onclick={onSave}>Save</Button>
    <Button variant="outlined" onclick={onCancel}>Cancel</Button>
  </span>
{:else}
  <Button variant="outlined" onclick={onEdit}>Edit row</Button>
{/if}
