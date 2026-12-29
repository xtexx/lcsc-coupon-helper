<script lang="ts">
    import { cartService } from "../service/cart.svelte.ts";
    import { cacheUpdatedTime } from "../storage/caches.svelte";
    import Analysis from "./components/analysis/Analysis.svelte";
    import Settings from "./components/settings/Settings.svelte";
    import CouponSuggestions from "./components/suggestions/CouponSuggestions.svelte";
    import { createPanel } from "./floating-window";
    import { currentPageType } from "./ui";

    let cacheOutdated = $derived(Date.now() - cacheUpdatedTime.value >= 12 * 60 * 60 * 1000);
</script>

{#if cacheOutdated}
    <p class="color-red">建议更新缓存</p>
{/if}
{#if currentPageType === "cart"}
    <button onclick={() => createPanel("用券建议", CouponSuggestions)}>建议</button>
    <button onclick={() => createPanel("价格分析", Analysis)}>分析</button>
{/if}
<hr />
<button onclick={() => createPanel("设置", Settings)} data-compact>设置</button>
<button onclick={() => cartService.itemsRefresh ++} data-compact>刷新</button>
{#await cartService.itemsPromise}
    <span aria-busy="true">加载购物车……</span>
{:catch err}
    <span class="color-red">加载购物车失败：{err.message}</span>
{/await}
