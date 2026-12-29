<script lang="ts">
    import { cartService } from "../../../service/cart.svelte";
    import { Coupon } from "../../../service/coupon.svelte";
    import { activityCache, userInfo } from "../../../storage/caches.svelte";
    import CouponInfoCard from "../analysis/CouponInfoCard.svelte";

    let { kind }: { kind: "activityCoupons" | "takenCoupons" } = $props();

    let coupons = $derived(activityCache.value[kind] ?? []);
</script>

{#each coupons as info}
    <CouponInfoCard
        {info}
        result={new Coupon(info).applyOnCart(userInfo.value, cartService.items ?? [])}
        debug={true}
    />
{/each}
