<script lang="ts">
    import { GM_info } from "$";

    import { context } from "../../../storage/caches.svelte";
    import { devMode } from "../../ui";

    let comboTimestamp = $state(0),
        comboTimes = $state(0);
    function clickDebugMode() {
        if (context.value.debug) return;
        const now = Date.now();
        if (now - comboTimestamp > 2000) {
            comboTimestamp = now;
            comboTimes = 0;
        } else {
            comboTimes++;
            if (comboTimes > 5) context.value.debug = true;
        }
    }
</script>

<article data-compact class="text-center">
    <h1>lcsc-coupon-helper</h1>
    <p onpointerdown={clickDebugMode}>v{GM_info.script.version} by {GM_info.script.author}, etc.</p>
    <p>Released under MIT license.</p>
    {#if context.value.debug}
        <p>调试模式</p>
    {/if}
    {#if devMode}
        <p>开发模式</p>
    {/if}
</article>
