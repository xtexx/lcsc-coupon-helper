<script lang="ts">
    import { cacheUpdatedTime } from "../storage/caches.svelte";
    import CouponSuggestions from "./components/CouponSuggestions.svelte";
    import Settings from "./components/Settings.svelte";
    import { createPanel } from "./floating-window";
    import { currentPageType } from "./ui";

    let cachedExpired = $derived(Date.now() - cacheUpdatedTime.value >= 2 * 24 * 60 * 60 * 1000);
</script>

{#if cachedExpired}
    <p color="red">建议更新缓存</p>
{/if}
{#if currentPageType === "cart"}
    <button onclick={() => createPanel("用券建议", CouponSuggestions)}>建议</button>
{/if}
<button onclick={() => createPanel("设置", Settings)}>设置</button>
