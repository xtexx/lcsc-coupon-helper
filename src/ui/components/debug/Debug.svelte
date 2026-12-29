<script lang="ts">
    import { context } from "../../../storage/caches.svelte";
    import { createPanel } from "../../floating-window";
    import CartServiceDebug from "./CartServiceDebug.svelte";
    import CatalogTreeDebug from "./CatalogTreeDebug.svelte";
    import CouponCacheDebug from "./CouponCacheDebug.svelte";
</script>

<div data-compact>
    <div>
        <button onclick={() => (context.value.debug = false)}>关闭</button>
    </div>
    <div>
        <button
            onclick={() => createPanel("活动优惠券", CouponCacheDebug, { kind: "activityCoupons" })}
        >
            活动优惠券
        </button>
        <button
            onclick={() => createPanel("已领优惠券", CouponCacheDebug, { kind: "takenCoupons" })}
        >
            已领优惠券
        </button>
    </div>
    <div>
        <button onclick={() => createPanel("CatalogTree", CatalogTreeDebug)}>CatalogTree</button>
        <button onclick={() => createPanel("CartService", CartServiceDebug)}>CartService</button>
    </div>
</div>
