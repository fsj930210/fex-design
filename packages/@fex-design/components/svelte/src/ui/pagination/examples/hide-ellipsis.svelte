<script lang="ts">
  import { Pagination } from "@fex-design/svelte/ui/pagination";
</script>

<div class="grid w-full gap-space-lg">
  <Pagination total={500} defaultPage={10} showEllipsis={false} siblingCount={1} />
</div>
