<script lang="ts">
  import { Pagination } from "@fex-design/svelte/ui/pagination";
</script>

<div class="grid w-full gap-space-lg">
  <Pagination
    total={200}
    defaultPage={8}
    disabled
    showTotal
    showSizeChanger
    showQuickJumper
  />
</div>
