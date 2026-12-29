<script lang="ts">
    import { cartService } from "../../../service/cart.svelte.ts";
    import CouponAnalysis from "./CouponAnalysis.svelte";
    import PriceComposition from "./PriceComposition.svelte";
</script>

{#await cartService.itemsPromise}
    <span aria-busy="true">获取商品中……</span>
{:then}
    <details name="analysis-panel" open>
        <summary>价格组成</summary>
        <PriceComposition />
    </details>
    <hr />
    <details name="analysis-panel" open>
        <summary>优惠券分析</summary>
        <CouponAnalysis />
    </details>
{:catch err}
    <span class="color-red">获取商品失败：{err.message}</span>
{/await}
