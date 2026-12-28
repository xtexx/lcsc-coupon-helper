<script lang="ts">
    import CacheStatus from "./CacheStatus.svelte";
    import ContextSettings from "./ContextSettings.svelte";
</script>

<details name="cache-status" open>
    <summary>数据缓存</summary>
    <CacheStatus />
</details>

<hr />

<details name="context" open>
    <summary>上下文</summary>
    <ContextSettings />
</details>
