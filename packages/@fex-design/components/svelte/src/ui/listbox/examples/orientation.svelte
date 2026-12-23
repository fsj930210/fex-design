<script lang="ts">
  import { Listbox } from "@fex-design/svelte/ui/listbox";

  const options = [
    { value: "react", label: "React" },
    { value: "vue", label: "Vue" },
    { value: "solid", label: "Solid" },
  ];
</script>

<div class="grid w-full max-w-2xl gap-3">
  <Listbox
    {options}
    orientation="horizontal"
   
    indicator={false}
  />
</div>
