<script lang="ts">
  let { value }: { value: unknown } = $props();
</script>

<span class="text-muted-foreground">平均 {Math.round(Number(value))}</span>
