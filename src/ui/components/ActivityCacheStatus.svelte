<script lang="ts">
    function greet() {
        alert("Welcome to Svelte!");
    }
</script>

<button onclick={greet}>aa</button>

<style>
    button {
        font-size: 2em;
        background: red;
        color: green;
    }
</style>
