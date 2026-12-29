<script lang="ts">
    import { context } from "../../../storage/caches.svelte";
    import { createPanel } from "../../floating-window";
    import CatalogTreeDebug from "./CatalogTreeDebug.svelte";
    import CouponCacheDebug from "./CouponCacheDebug.svelte";
</script>

<div data-compact>
    <button onclick={() => (context.value.debug = false)}>关闭调试模式</button>
    <button
        onclick={() => createPanel("活动优惠券", CouponCacheDebug, { kind: "activityCoupons" })}
    >
        查看活动优惠券
    </button>
    <button onclick={() => createPanel("已领优惠券", CouponCacheDebug, { kind: "takenCoupons" })}>
        查看已领优惠券
    </button>
    <button onclick={() => createPanel("类目树", CatalogTreeDebug)}>查看类目树</button>
</div>
