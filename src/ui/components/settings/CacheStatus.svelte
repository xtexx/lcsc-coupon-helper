<script lang="ts">
    import { Coupon } from "../../../service/coupon.svelte.ts";
    import { cacheUpdatedTime, updateCaches, userInfo } from "../../../storage/caches.svelte.ts";
    import { activityCache } from "../../../storage/caches.svelte.ts";
    import { useRelativeTime } from "../../utils.svelte.ts";

    let updatePromise = $state<Promise<void> | undefined>();
    let cacheUpdatedAt = $derived(new Date(cacheUpdatedTime.value));
    let availableCouponCount = $derived(
        activityCache.value.activityCoupons?.filter((c) => new Coupon(c).canTake(userInfo.value))
            .length,
    );

    function startUpdateCache() {
        updatePromise = updateCaches();
    }
</script>

<p>
    <button onclick={startUpdateCache} data-compact>更新</button>
    {#if updatePromise}
        {#await updatePromise}
            <span aria-busy="true">更新中……</span>
        {:then}
            <span class="color-green">更新成功</span>
        {:catch err}
            <span class="color-red">失败：{err.message}</span>
        {/await}
    {:else if cacheUpdatedAt}
        <span>
            最近更新于<time datetime={cacheUpdatedAt.toISOString()}>
                {useRelativeTime(cacheUpdatedAt)()}
            </time>
        </span>
    {:else}
        <span class="color-red">无数据</span>
    {/if}
</p>
<p>
    <span>用户：{userInfo.value.customerCode} / {userInfo.value.nickName}</span>
    {#if userInfo.value.isPlus}
        <span>（Plus）</span>
    {/if}
</p>
<p>已领取共{activityCache.value.takenCoupons?.length}张优惠券</p>
<p>可领取共{availableCouponCount}张优惠券</p>
