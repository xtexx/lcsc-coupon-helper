<script lang="ts">
    import { GM_info } from "$";

    import { context } from "../../../storage/caches.svelte";

    let comboTimestamp = $state(0),
        comboTimes = $state(0);
    function clickDebugMode() {
        if (context.value.debug) return;
        const now = Date.now();
        if (now - comboTimestamp > 2000) comboTimestamp = now;
        else {
            comboTimes++;
            if (comboTimes > 5) context.value.debug = true;
        }
    }
</script>

<article data-compact>
    <h1>lcsc-coupon-helper</h1>
    <p class="text-center" onpointerdown={clickDebugMode}>
        v{GM_info.script.version} by {GM_info.script.author}
    </p>
</article>
