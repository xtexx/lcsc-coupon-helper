<script lang="ts">
    import { cartService } from "../../../service/cart.svelte";
    import { context } from "../../../storage/caches.svelte";
</script>

<fieldset data-compact>
    <label>
        <input name="plus-mode" type="checkbox" role="switch" bind:checked={context.value.isPlus} />
        PLUS模式
    </label>
    <label>
        <input
            name="student-auth"
            type="checkbox"
            role="switch"
            bind:checked={context.value.isStudent}
        />
        学生认证
    </label>
    <label>
        <input
            name="mobile-emu"
            type="checkbox"
            role="switch"
            bind:checked={context.value.isMobile}
        />
        移动端
    </label>
    <label>
        购物车
        <select name="context-cart" required bind:value={context.value.cart}>
            {#each cartService.cartInfos as info}
                <option value={info.id}>{info.name}</option>
            {/each}
        </select>
    </label>
</fieldset>
