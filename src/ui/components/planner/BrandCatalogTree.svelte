<script lang="ts">
    import type { BrandCatalogNode } from "../../../service/brand-catalog.svelte";

    let {
        nodes,
        selected,
        onToggle,
        onSelectMany,
    }: {
        nodes: BrandCatalogNode[];
        selected: string[];
        onToggle: (key: string) => void;
        onSelectMany: (keys: string[]) => void;
    } = $props();

    function branchKeys(list: BrandCatalogNode[]): string[] {
        return list.flatMap((node) => [
            ...(node.children.length > 0 ? [node.key] : []),
            ...branchKeys(node.children),
        ]);
    }

    function selectionKeys(list: BrandCatalogNode[]): string[] {
        return list.flatMap((node) => [
            ...(node.combination ? [node.key] : []),
            ...selectionKeys(node.children),
        ]);
    }

    let expanded = $state(new Set<string>());
    let selectedSet = $derived(new Set(selected));

    function toggleExpand(key: string) {
        const next = new Set(expanded);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        expanded = next;
    }
</script>

<div class="tree-actions">
    <button type="button" data-compact onclick={() => (expanded = new Set(branchKeys(nodes)))}>
        展开
    </button>
    <button type="button" data-compact onclick={() => (expanded = new Set())}>折叠</button>
    <button type="button" data-compact onclick={() => onSelectMany(selectionKeys(nodes))}>
        全选
    </button>
    <button type="button" data-compact onclick={() => onSelectMany([])}>清空</button>
</div>

{#snippet renderNode(node: BrandCatalogNode)}
    <li>
        {#if node.children.length > 0}
            <button
                type="button"
                class="toggle secondary"
                onclick={() => toggleExpand(node.key)}
                aria-expanded={expanded.has(node.key)}
            >
                {expanded.has(node.key) ? "▾" : "▸"}
            </button>
        {/if}
        {#if node.combination}
            <label class="inline-block">
                <input
                    type="checkbox"
                    checked={selectedSet.has(node.key)}
                    onchange={() => onToggle(node.key)}
                />
                {node.name}
            </label>
        {:else}
            <span>{node.name}</span>
        {/if}
    </li>
    {#if node.children.length > 0 && expanded.has(node.key)}
        <ul>
            {#each node.children as child (child.key)}
                {@render renderNode(child)}
            {/each}
        </ul>
    {/if}
{/snippet}

<ul class="catalog-tree">
    {#each nodes as node (node.key)}
        {@render renderNode(node)}
    {/each}
</ul>
