<script lang="ts">
    import { activityCache } from "../../storage/caches.svelte";
    import CouponInfoCard from "./CouponInfoCard.svelte";

    let { kind }: { kind: "activityCoupons" | "takenCoupons" } = $props();

    let coupons = $derived(activityCache.value[kind] ?? []);
</script>

{#each coupons as info}
    <CouponInfoCard {info} />
{/each}
