<script lang="ts">
    import { cartService } from "../../service/cart.svelte";
    import { couponService } from "../../service/coupon.svelte.ts";
</script>

{#await cartService.itemsPromise}
    <span aria-busy="true">获取商品中……</span>
{:then}
    {#if couponService.suggestions.length === 0}<p>暂无建议</p>{/if}
    {#each couponService.suggestions as { info, taken, result } (info.uuid || info.id)}
        <article>
            <header>
                {info.name}
                {#if result.applied}
                    <span class="badge bg-green-7">无需凑单</span>
                {/if}
                {#if result.freight}
                    <span class="badge bg-fuchsia-6">运费券</span>
                {/if}
                {#if !taken}
                    <span class="badge bg-blue-5">可领取</span>
                {/if}
                <br />
                <small class="color-gray">（{info.activityName}）</small>
            </header>
            <p>{#if result.needMoney}差{result.needMoney}元生效，{/if}可省{result.savedMoney}元</p>
        </article>
    {/each}
{:catch err}
    <span class="color-red">获取商品失败：{err.message}</span>
{/await}
