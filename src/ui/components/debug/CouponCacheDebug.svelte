<script lang="ts">
    import { Coupon, couponService } from "../../../service/coupon.svelte";
    import { activityCache } from "../../../storage/caches.svelte";
    import CouponInfoCard from "../analysis/CouponInfoCard.svelte";

    let { kind }: { kind: "activityCoupons" | "takenCoupons" } = $props();

    let coupons = $derived(activityCache.value[kind] ?? []);
</script>

{#each coupons as info}
    <CouponInfoCard {info} result={couponService.applyOnCart(new Coupon(info))} debug={true} />
{/each}
