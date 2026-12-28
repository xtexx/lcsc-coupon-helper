<script lang="ts">
    import { cartService } from "../../service/cart.svelte";
    import { Coupon, couponService } from "../../service/coupon.svelte.ts";
    import { userInfo } from "../../storage/caches.svelte";

    let suggestions = $derived.by(() => {
        const products = cartService.items;
        if (!products) return [];
        const user = userInfo.value;
        return couponService.allCoupons
            .map(({ info, taken }) => ({
                info,
                taken,
                result: new Coupon(info).applyOnCart(user, products),
            }))
            .filter(({ taken, result }) => !taken || !result.applied)
            .filter(({ result }) => result.needMoney <= result.savedMoney)
            .sort((a, b) => b.result.savedMoney - a.result.savedMoney)
            .sort((a, b) => Number(b.result.applied) - Number(a.result.applied));
    });
</script>

{#await cartService.itemsPromise}
    <span aria-busy="true">获取商品中……</span>
{:then}
    {#if suggestions.length === 0}<p>暂无建议</p>{/if}
    {#each suggestions as { info, taken, result } (info.uuid || info.id)}
        <article>
            <header>
                {info.name}
                {#if result.applied && !taken}
                    <span class="badge bg-green-7">领取后立即生效</span>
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
