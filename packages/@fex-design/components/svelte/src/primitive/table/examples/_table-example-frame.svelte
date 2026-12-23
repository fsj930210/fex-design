<script lang="ts">
  import type { Snippet } from 'svelte'

  let { children }: { children?: Snippet } = $props()
</script>

<div class="w-full min-w-0">
  {@render children?.()}
</div>
