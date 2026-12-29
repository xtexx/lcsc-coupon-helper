<script lang="ts">
    import { cartService } from "../../../service/cart.svelte";
</script>

<div>
    <p>
        目标购物车：<code>{cartService.currentCart.id}</code>（{cartService.currentCart.name}）
        <br />
        默认购物车：<code>{cartService.defaultCart.id}</code>（{cartService.defaultCart.name}）
    </p>
    购物车缓存：
    <ol>
        {#each cartService.cartInfos as cart}
            <li><code>{cart.id}</code>（{cart.name}）</li>
        {/each}
    </ol>
    <details>
        <summary>商品信息</summary>
        {#each cartService.items ?? [] as item}
            <article data-compact>
                <header>{item.spn}</header>
                <dl>
                    <dt>ID</dt>
                    <dd><code>{item.id}</code></dd>
                    <dt>SPN</dt>
                    <dd><code>{item.spn}</code></dd>
                    <dt>MPN</dt>
                    <dd><code>{item.mpn}</code></dd>
                    <dt>名称</dt>
                    <dd>{item.name}</dd>
                    <dt>品牌</dt>
                    <dd>{item.brandName ?? "(none)"}</dd>
                    <dt>类目</dt>
                    <dd>{item.catalogName ?? "(none)"}</dd>
                    <dt>MRO</dt>
                    <dd>{String(item.isMro)}</dd>
                    <dt>可用券</dt>
                    <dd>{String(item.mayUseCoupon)}</dd>
                    <dt>库存</dt>
                    <dd>{item.stockCount}</dd>
                    <dt>数量递增</dt>
                    <dd>{item.splitRatio}</dd>
                    <dt>最小起订量</dt>
                    <dd>{item.minBuyCount}</dd>
                    <dt>最大订购量</dt>
                    <dd>{item.maxBuyCount ?? "(none)"}</dd>
                    <dt>购物车价格</dt>
                    <dd>{item.linePrice ?? "？"}元</dd>
                    <dt>价格</dt>
                    <ol>
                        {#each item.prices as r}
                            <li>{r.minCount}-{r.maxCount ?? ""}：{r.price}元</li>
                        {/each}
                    </ol>
                    {#if item.discount}
                        <dt>活动名</dt>
                        <dd>{item.discount.activityName}</dd>
                        <dt>活动价格</dt>
                        <ol>
                            {#each item.discount.prices as r}
                                <li>
                                    {r.minCount}-{r.maxCount ?? ""}：{r.price}元（{r.discount}%）
                                </li>
                            {/each}
                        </ol>
                    {/if}
                </dl>
            </article>
        {/each}
    </details>
</div>
