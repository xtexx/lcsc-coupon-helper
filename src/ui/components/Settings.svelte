<script lang="ts">
    import { createPanel } from "../floating-window";
    import CacheStatus from "./CacheStatus.svelte";
    import CatalogTreeDebug from "./CatalogTreeDebug.svelte";
    import ContextSettings from "./ContextSettings.svelte";
    import CouponCacheDebug from "./CouponCacheDebug.svelte";
</script>

<details open>
    <summary>数据缓存</summary>
    <CacheStatus />
</details>

<hr />

<details open>
    <summary>上下文</summary>
    <ContextSettings />
</details>

<hr />

<details>
    <summary>调试</summary>
    <div data-compact>
        <button
            onclick={() => createPanel("活动优惠券", CouponCacheDebug, { kind: "activityCoupons" })}
        >
            查看活动优惠券
        </button>
        <button
            onclick={() => createPanel("已领优惠券", CouponCacheDebug, { kind: "takenCoupons" })}
        >
            查看已领优惠券
        </button>
        <button onclick={() => createPanel("类目树", CatalogTreeDebug)}>查看类目树</button>
    </div>
</details>
