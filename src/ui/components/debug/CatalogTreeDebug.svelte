<script lang="ts">
    import { catalogTree } from "../../../storage/caches.svelte";
    import type { CatalogTree } from "../../../types/base";

    let nodes = $derived(catalogTree.value);
</script>

{#snippet renderTree(list: CatalogTree[])}
    <ul>
        {#each list as node}
            <li>
                {node.name}
                {#if node.id != null}<small class="color-gray">（{node.id}）</small>{/if}
                {#if node.children.length > 0}
                    {@render renderTree(node.children)}
                {/if}
            </li>
        {/each}
    </ul>
{/snippet}

{#if nodes.length === 0}
    <p class="color-red">无数据</p>
{:else}
    {@render renderTree(nodes)}
{/if}
