<script lang="ts">
  import { Listbox } from "@fex-design/svelte/ui/listbox";

  const options = [
    {
      label: "主流框架",
      options: [
        { value: "react", label: "React" },
        { value: "vue", label: "Vue" },
      ],
    },
    {
      label: "轻量方案",
      options: [
        { value: "solid", label: "Solid" },
        { value: "svelte", label: "Svelte" },
      ],
    },
  ];
</script>

<div class="grid w-full max-w-md gap-3">
  <Listbox {options} />
</div>
