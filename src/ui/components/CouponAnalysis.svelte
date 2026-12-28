<script lang="ts">
    import { cartService } from "../../service/cart.svelte.ts";
    import { Coupon } from "../../service/coupon.svelte.ts";
    import { context, userInfo } from "../../storage/caches.svelte.ts";
    import type { BrandInfo, CatalogInfo, MemberLevel, OrderType } from "../../types/base";

    const memberLevelNames: Record<MemberLevel, string> = {
        general: "注册会员",
        bronzemedal: "铜牌会员",
        silvermedal: "银牌会员",
        goldmedal: "金牌会员",
        diamondmedal: "钻石会员",
        lmperialcrown: "皇冠会员",
    };

    const orderTypeNames: Record<OrderType, string> = {
        dos_order: "面板打印",
        group_order: "立推订单",
        ics_order: "ERP",
        lc_book_order: "订货",
        mall_order: "现货",
        oversea_purchase_order: "海外代购",
        purchase_group_order: "多人团",
        s2b_order: "S2B",
    };

    const formatCatalog = (catalog: CatalogInfo): string =>
        catalog.id === -1
            ? "所有MRO"
            : catalog.id === -2
              ? "所有元器件"
              : (catalog.name ?? (catalog.id == null ? "未知分类" : `分类${catalog.id}`));

    const formatBrand = (brand: BrandInfo): string =>
        brand.name ?? (brand.id == null ? "未知品牌" : `品牌${brand.id}`);

    const user = userInfo.value;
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
        <hr />
        条件：
        <ul class="coupon-conditions-list">
            {#if info.minPrice}
                <li data-cond-meet={result.appliedPrice >= info.minPrice}>
                    <span data-tooltip="目前计入{result.appliedPrice}元">
                        满{info.minPrice}元可用
                    </span>
                </li>
            {/if}
            {#if !info.memberLevels.includes("general")}
                <li data-cond-meet={new Coupon(info).matchMemberLevel(user)}>
                    会员等级：{info.memberLevels.map((level) => memberLevelNames[level]).join("、")}
                </li>
            {/if}
            {#if info.requirePlus}
                <li data-cond-meet={context.value.isPlus}>限PLUS会员</li>
            {/if}
            {#if info.requireStudent}
                <li data-cond-meet={context.value.isStudent}>需学生认证</li>
            {/if}
            {#if info.requireMobile}
                <li data-cond-meet={context.value.isMobile}>限移动端使用</li>
            {/if}
            <li
                data-cond-meet={info.orderTypes.includes("mall_order")}
                data-cond-hint={!info.orderTypes.includes("mall_order")}
            >
                订单类型：{info.orderTypes.map((type) => orderTypeNames[type]).join("、")}
            </li>
            {const includedScope = $derived(
                [
                    ...info.includeProducts,
                    ...info.includeBrands.map(formatBrand),
                    ...info.includeCatalogs.map(formatCatalog),
                ].join("、"),
            )}
            {const excludedScope = $derived(
                [
                    ...info.excludeProducts,
                    ...info.excludeBrands.map(formatBrand),
                    ...info.excludeCatalogs.map(formatCatalog),
                ].join("、"),
            )}
            {#if includedScope}
                <li>适用范围：{includedScope}</li>
            {/if}
            {#if excludedScope}
                <li>不适用：{excludedScope}</li>
            {/if}
            {#if info.validFrom || info.validTo}
                <li>
                    有效期：
                    {info.validFrom ? new Date(info.validFrom).toLocaleDateString() : "—"}
                    至
                    {info.validTo ? new Date(info.validTo).toLocaleDateString() : "—"}
                </li>
            {/if}
            <li>每人限领{info.maxCountPerCustomer}张</li>
            {#if info.totalCount != null}
                <li>
                    限量{info.totalCount}张
                    {#if info.takenCount != null}（已领{info.takenCount}张）{/if}
                </li>
            {/if}
        </ul>
    </article>
{/each}
