<script lang="ts">
  import { Listbox } from "@fex-design/svelte/ui/listbox";

  const options = [
    { value: "react", label: "React" },
    { value: "vue", label: "Vue" },
    { value: "solid", label: "Solid" },
  ];
</script>

<div class="grid w-full max-w-2xl gap-6 md:grid-cols-2">
  <section class="grid min-w-0 gap-2">
    <h3>LTR</h3>
    <Listbox {options} dir="ltr" />
  </section>
  <section class="grid min-w-0 gap-2">
    <h3>RTL</h3>
    <Listbox {options} dir="rtl" />
  </section>
</div>
