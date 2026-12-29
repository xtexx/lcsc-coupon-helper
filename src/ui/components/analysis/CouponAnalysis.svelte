<script lang="ts">
    import { cartService } from "../../../service/cart.svelte.ts";
    import CouponInfoCard from "./CouponInfoCard.svelte";
</script>

{#each cartService.couponApplyInfos as { info, result }}
    <CouponInfoCard {info} {result} debug={false} />
{/each}
