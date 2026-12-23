<script lang="ts">
  import {
    PaginationRoot,
    PaginationContent,
    PaginationPageButton,
    PaginationNavigationButton,
    PaginationEllipsis,
  } from "@fex-design/svelte/primitive/pagination";
</script>

<div class="grid w-full gap-space-lg">
  <PaginationRoot total={500} defaultPage={10} showEllipsis={false} siblingCount={1}>
    {#snippet children(snapshot)}
      <PaginationContent>
        <PaginationNavigationButton direction="prev" />
        {#each snapshot.pages as item (item.key)}
          {#if item.type === "page"}<PaginationPageButton page={item.page} />
          {:else}<PaginationEllipsis direction={item.type === "ellipsis" ? item.direction : undefined} />{/if}
        {/each}
        <PaginationNavigationButton direction="next" />
      </PaginationContent>
    {/snippet}
  </PaginationRoot>
</div>
