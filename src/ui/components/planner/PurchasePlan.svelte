<script lang="ts">
    import { searchProducts } from "../../../api/stock";
    import { combinationKey, type BrandCatalogGroup } from "../../../service/brand-catalog.svelte";
    import { cartService } from "../../../service/cart.svelte";
    import { Coupon, type CouponInfo } from "../../../service/coupon.svelte";
    import { findClosestPurchasePlans, type PurchasePlan as Plan } from "../../../service/planner";
    import { Product, type ProductInfo } from "../../../service/product.svelte";
    import { userInfo } from "../../../storage/caches.svelte";
    import PurchasePlanConfig from "./PurchasePlanConfig.svelte";

    let { info }: { info: CouponInfo } = $props();

    type PlanResult = {
        plans: Plan[];
        targetPrice: number;
        appliedPrice: number;
    };

    let selected = $state<string[]>([]);
    let groups = $state<BrandCatalogGroup[]>([]);
    let planPromise = $state<Promise<PlanResult> | undefined>(undefined);

    async function computePlan(): Promise<PlanResult> {
        await cartService.itemsPromise;
        const coupon = new Coupon(info);
        const user = userInfo.value;
        const result = coupon.applyOnCart(user, cartService.items ?? []);
        const targetPrice = Math.max(0, info.minPrice - result.appliedPrice);

        // 搜索产品
        const queries = groups
            .flatMap((group) => group.combinations)
            .filter((combo) => selected.includes(combinationKey(combo)));
        const bySpn = new Map<string, ProductInfo>();
        for (const { brand, catalog } of queries) {
            if (brand.id == null || catalog.id == null || catalog.id <= 0) continue;
            const list = await searchProducts(catalog.id, brand.id, 3);
            for (let item of list) {
                if (coupon.canUseOn(user, item)) {
                    if (item.maxBuyCount) {
                        item.maxBuyCount = Math.min(item.maxBuyCount, item.stockCount);
                    } else {
                        item.maxBuyCount = item.stockCount;
                    }
                    bySpn.set(item.spn, item);
                }
            }
        }
        const products = [...bySpn.values()].map((item) => new Product(item));

        return {
            plans: findClosestPurchasePlans(products, targetPrice, 10),
            targetPrice,
            appliedPrice: result.appliedPrice,
        };
    }

    function startPlan() {
        planPromise = computePlan();
    }
</script>

<div
    class="grid grid-cols-[repeat(2,minmax(220px,1fr))] grid-rows-[minmax(0,1fr)] gap-4 max-h-[calc(60vh-5rem)]"
>
    <div class="min-w-0 min-h-0 overflow-y-auto max-h-full">
        <button type="button" onclick={startPlan} data-compact>生成</button>
        <PurchasePlanConfig {info} bind:selected bind:groups />
    </div>
    <div class="plan-results min-w-0 min-h-0 overflow-y-auto">
        {#if planPromise}
            {#await planPromise}
                <span aria-busy="true">生成计划中……</span>
            {:then { plans, targetPrice, appliedPrice }}
                <p>已计入{appliedPrice}元，目标缺口{Math.floor(targetPrice * 100) / 100}元</p>
                {#if plans.length === 0}
                    <p class="color-gray">未找到可用方案</p>
                {/if}
                {#each plans as plan, i (i)}
                    <article>
                        <header>方案{i + 1}：{plan.totalPrice}元</header>
                        <ul>
                            {#each plan.items as item (item.product.info.spn)}
                                <li>
                                    {item.product.info.name}（{item.product.info.spn}） ×{
                                        item.count
                                    }（{item.price}元）
                                </li>
                            {/each}
                        </ul>
                    </article>
                {/each}
            {:catch err}
                <span class="color-red">生成失败：{err.message}</span>
            {/await}
        {/if}
    </div>
</div>
