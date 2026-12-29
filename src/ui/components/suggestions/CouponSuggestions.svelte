<script lang="ts">
    import { cartService } from "../../../service/cart.svelte.ts";
    import { couponService } from "../../../service/coupon.svelte.ts";
    import CouponSuggestion from "./CouponSuggestion.svelte";
</script>

{#await cartService.itemsPromise}
    <span aria-busy="true">获取商品中……</span>
{:then}
    {#if couponService.suggestions.length === 0}<p>暂无建议</p>{/if}
    {#each couponService.suggestions as suggestion (suggestion.info.uuid || suggestion.info.id)}
        <CouponSuggestion {suggestion} />
    {/each}
{:catch err}
    <span class="color-red">获取商品失败：{err.message}</span>
{/await}
