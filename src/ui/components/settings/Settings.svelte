<script lang="ts">
    import { context } from "../../../storage/caches.svelte";
    import Debug from "../debug/Debug.svelte";
    import About from "./About.svelte";
    import CacheStatus from "./CacheStatus.svelte";
    import ContextSettings from "./ContextSettings.svelte";
</script>

<div>
    <details open>
        <summary>数据缓存</summary>
        <CacheStatus />
    </details>

    <hr />

    <details open>
        <summary>上下文</summary>
        <ContextSettings />
    </details>

    <hr />

    <details>
        <summary>关于</summary>
        <About />
    </details>

    {#if context.value.debug}
        <hr />
        <details>
            <summary>调试</summary>
            <Debug />
        </details>
    {/if}
</div>
