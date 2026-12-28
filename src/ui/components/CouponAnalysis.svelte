<script lang="ts">
    import { cartService } from "../../service/cart.svelte.ts";
</script>

{#each cartService.couponApplyInfos as { info, result }}
    <article>
        <header>
            {info.name}
            {#if result.applied}
                <span class="badge bg-green-7">已生效</span>
            {/if}
            {#if info.type === "freight"}
                <span class="badge bg-fuchsia-6">运费券</span>
            {:else if info.type === "mro_freight"}
                <span class="badge bg-fuchsia-6">MRO运费券</span>
            {/if}
            <br />
            <small class="color-gray">（{info.activityName}）</small>
        </header>
        {const discounts = $derived(
            [
                info.discountPrice !== 0 ? `减${info.discountPrice}元` : null,
                info.discountRatio !== 100 ? `打${info.discountRatio}折` : null,
            ].filter((x) => x !== null),
        )}
        <p>
            优惠：{discounts.join("、")}
            {#if result.freight}（运费）{/if}
            {#if info.maxDiscountPrice}（最多减{info.maxDiscountPrice}元）{/if}
        </p>
        <p>
            条件：//TODO
        </p>
    </article>
{/each}
