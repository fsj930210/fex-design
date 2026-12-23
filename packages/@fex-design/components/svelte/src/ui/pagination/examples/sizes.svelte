<script lang="ts">
  import { Pagination } from "@fex-design/svelte/ui/pagination";
</script>

<div class="grid w-full gap-space-lg">
  <Pagination
    total={200}
    defaultPage={8}
    size="sm"
    showTotal
    showSizeChanger
    showQuickJumper
  />
  <Pagination
    total={200}
    defaultPage={8}
    size="md"
    showTotal
    showSizeChanger
    showQuickJumper
  />
  <Pagination
    total={200}
    defaultPage={8}
    size="lg"
    showTotal
    showSizeChanger
    showQuickJumper
  />
</div>
