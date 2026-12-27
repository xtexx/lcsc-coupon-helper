<script lang="ts">
    import ActivityCacheStatus from "./components/CacheStatus.svelte";
    import CouponSuggestions from "./components/CouponSuggestions.svelte";
    import { currentPageType } from "./ui";
</script>

<ActivityCacheStatus></ActivityCacheStatus>

{#if currentPageType === "cart"}
    <CouponSuggestions></CouponSuggestions>
{/if}

<style></style>
