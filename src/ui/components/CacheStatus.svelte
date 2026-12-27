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

<div>
    <button onclick={startUpdateCache}>更新缓存数据</button>
    {#if cacheUpdatedAt}
        <span>
            缓存最近更新于<time datetime={cacheUpdatedAt.toISOString()}>
                {useRelativeTime(cacheUpdatedAt)}
            </time>
        </span>
    {:else}
        <span>无数据</span>
    {/if}
    {#if updatePromise}
        {#await updatePromise}
            <span>更新中……</span>
        {:then}
            <span>更新成功</span>
        {:catch err}
            <span color="red">失败：{err.message}</span>
        {/await}
    {/if}
</div>
<div>
    <span>用户：{userInfoCache.value.customerCode} / {userInfoCache.value.nickName}</span>
    {#if userInfoCache.value.isPlus}
        <span>（Plus）</span>
    {/if}
</div>
<div>
    <span>已领取共{activityCache.value.takenCoupons?.length}张优惠券</span>
    <span>可领取共{availableCouponCount}张优惠券</span>
</div>
