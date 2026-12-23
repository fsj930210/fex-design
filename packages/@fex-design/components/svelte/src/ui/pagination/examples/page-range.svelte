<script lang="ts">
  import { Pagination } from "@fex-design/svelte/ui/pagination";
</script>

<div class="grid w-full gap-space-lg">
  <Pagination
    total={200}
    defaultPage={8}
    siblingCount={0}
    boundaryCount={0}
    showTotal
    showSizeChanger
    showQuickJumper
  />
  <Pagination
    total={200}
    defaultPage={8}
    siblingCount={2}
    boundaryCount={2}
    showTotal
    showSizeChanger
    showQuickJumper
  />
</div>
