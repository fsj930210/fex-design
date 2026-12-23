<script lang="ts">
  import { Listbox } from "@fex-design/svelte/ui/listbox";

  const options = [
    { value: "react", label: "React" },
    { value: "vue", label: "Vue" },
    { value: "solid", label: "Solid" },
  ];
</script>

<div class="grid w-full max-w-md gap-3">
  <Listbox selectable {options} multiple defaultValue={["react", "solid"]} />
</div>
