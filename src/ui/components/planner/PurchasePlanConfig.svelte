<script lang="ts">
    import { untrack } from "svelte";

    import {
        buildBrandCatalogGroups,
        combinationKey,
        formatBrand,
        formatCatalog,
        type BrandCatalogGroup,
    } from "../../../service/brand-catalog.svelte";
    import type { CouponInfo } from "../../../service/coupon.svelte";
    import { catalogTree } from "../../../storage/caches.svelte";
    import BrandCatalogTree from "./BrandCatalogTree.svelte";

    let {
        info,
        selected = $bindable<string[]>([]),
        groups = $bindable<BrandCatalogGroup[]>([]),
    }: {
        info: CouponInfo;
        selected?: string[];
        groups?: BrandCatalogGroup[];
    } = $props();

    let groupsPromise = $derived(buildBrandCatalogGroups(info, catalogTree.value));

    $effect(() => {
        let cancelled = false;
        groupsPromise.then((result) => {
            if (!cancelled) groups = result;
        });
        return () => {
            cancelled = true;
        };
    });

    let lastInfo = untrack(() => info);
    $effect(() => {
        if (lastInfo !== info) {
            lastInfo = info;
            selected = [];
        }
    });

    function toggle(key: string) {
        selected = selected.includes(key) ? selected.filter((k) => k !== key) : [...selected, key];
    }
</script>

{#await groupsPromise}
    <span aria-busy="true">获取品牌类目信息中……</span>
{:then groups}
    {const allKeys = $derived(groups.flatMap((group) => group.combinations.map(combinationKey)))}
    {const selectedCombos = $derived(
        groups
            .flatMap((group) => group.combinations)
            .filter((combo) => selected.includes(combinationKey(combo))),
    )}
    <div class="plan-actions">
        <button type="button" data-compact onclick={() => (selected = allKeys)}>全选</button>
        <button type="button" data-compact onclick={() => (selected = [])}>清空</button>
    </div>
    <p>已选{selectedCombos.length}个组合</p>
    {#if selectedCombos.length > 0}
        <ul>
            {#each selectedCombos as combo (combinationKey(combo))}
                <li>{formatBrand(combo.brand)} / {formatCatalog(combo.catalog)}</li>
            {/each}
        </ul>
    {/if}
    {#if groups.length === 0}
        <p class="color-gray">无可用品牌类目组合</p>
    {/if}
    {#each groups as group (group.key)}
        {const groupKeys = $derived(group.combinations.map(combinationKey))}
        <details open data-compact>
            <summary>{group.name}（{group.combinations.length}类目）</summary>
            <BrandCatalogTree
                nodes={group.nodes}
                {selected}
                onToggle={toggle}
                onSelectMany={(keys) => {
                    selected = [...selected.filter((k) => !groupKeys.includes(k)), ...keys];
                }}
            />
        </details>
    {/each}
{:catch err}
    <span class="color-red">获取品牌类目失败：{err.message}</span>
{/await}
