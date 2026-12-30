<script lang="ts">
    import { cartService } from "../../../service/cart.svelte.ts";
    import { couponService } from "../../../service/coupon.svelte.ts";
</script>

<ul>
    <li>商品（共{cartService.totalLinePrice}元）</li>
    <ol>
        {#each cartService.items as item}
            <li>+{item.linePrice}元（{item.spn}/{item.mpn}）</li>
        {/each}
    </ol>
    <li>优惠券（共{cartService.totalItemsCouponPrice}元）</li>
    <ol>
        {#each couponService.appliedCouponResults as { info, result, coupon }}
            {#if coupon.isFreightCoupon}
                <li>-{result.savedMoney}元运费（{info.name}）</li>
            {:else}
                <li>
                    -{result.savedMoney}元（{info.name}）
                    {#if info.discountRatio !== 100}
                        ={result.appliedPrice}*{info.discountRatio}%
                    {/if}
                </li>
            {/if}
        {/each}
    </ol>
    <li>合计{cartService.finalItemsPrice}元，运费优惠{cartService.totalFreightCouponPrice}元</li>
</ul>
