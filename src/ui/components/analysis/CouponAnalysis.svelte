<script lang="ts">
    import { couponService } from "../../../service/coupon.svelte.ts";
    import CouponInfoCard from "./CouponInfoCard.svelte";
</script>

{#each couponService.couponResults as { info, result, taken }}
    {#if taken}
        <CouponInfoCard {info} {result} debug={false} />
    {/if}
{/each}
