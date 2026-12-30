<script lang="ts">
    import { takeCoupon as claimCoupon } from "../../../api/coupon.ts";
    import type { CouponService } from "../../../service/coupon.svelte.ts";
    import { createPanel } from "../../floating-window.ts";
    import CouponInfoCard from "../analysis/CouponInfoCard.svelte";
    import PurchasePlan from "../planner/PurchasePlan.svelte";

    let { suggestion }: { suggestion: CouponService["suggestions"][number] } = $props();
    let { info, taken, result, coupon } = $derived(suggestion);

    let claimPromise = $state<Promise<Date> | undefined>();
    function claim() {
        claimPromise = claimCoupon(info.uuid);
    }

    function openDetails() {
        createPanel("优惠券详情", CouponInfoCard, { info, result, debug: false });
    }
    function openPlanner() {
        createPanel("凑单计划", PurchasePlan, { info });
    }
</script>

<article>
    <header>
        {info.name}
        {#if result.applied}
            <span class="badge bg-green-7">无需凑单</span>
        {/if}
        {#if coupon.isFreightCoupon}
            <span class="badge bg-fuchsia-6">运费券</span>
        {/if}
        {#if !taken}
            <span class="badge bg-blue-5">可领取</span>
        {/if}
        <br />
        <small class="color-gray">（{info.activityName}）</small>
    </header>
    <p>{#if result.needMoney}差{result.needMoney}元生效，{/if}可省{result.savedMoney}元</p>
    <div data-compact>
        <button onclick={openDetails}>详情</button>
        {#if !taken}
            {#if claimPromise}
                {#await claimPromise}
                    <span aria-busy="true">领取中……</span>
                {:then}
                    <span class="color-green">领取成功</span>
                {:catch err}
                    <span class="color-red">领取失败：{err.message}</span>
                {/await}
            {:else}
                <button class="secondary" onclick={claim}>领取</button>
            {/if}
        {/if}
        {#if result.needMoney}
            <button class="secondary" onclick={openPlanner}>凑单</button>
        {/if}
    </div>
</article>
