<script lang="ts">
    import { Coupon } from "../../coupon";
    import { cacheUpdatedTime, updateCaches, userInfoCache } from "../../storage/caches.svelte";
    import { activityCache } from "../../storage/caches.svelte";
    import { useRelativeTime } from "../utils.svelte";

    let updatePromise = $state<Promise<void> | undefined>();
    let cacheUpdatedAt = $derived(new Date(cacheUpdatedTime.value));
    let availableCouponCount = $derived(
        activityCache.value.activityCoupons?.filter((c) =>
            new Coupon(c).canTake(userInfoCache.value),
        ).length,
    );

    function startUpdateCache() {
        updatePromise = updateCaches();
    }
</script>

<details><summary>优惠券推荐</summary></details>
