import { fetchCartInfos, fetchCartItems } from "../api/cart";
import { context } from "../storage/caches.svelte";
import { usePersistentStore } from "../storage/storage.svelte";
import { CartInfo, ProductInfo } from "../types/base";

export class CartService {
  cartsCache = usePersistentStore<CartInfo[]>("carts-cache", []);

  async updateCache() {
    this.cartsCache.value = await fetchCartInfos();
    if (!this.cartInfos.some((cart) => cart.id === context.value.cart)) {
      context.value.cart = this.defaultCart.id;
    }
  }

  get cartInfos() {
    return this.cartsCache.value;
  }

  defaultCart = $derived(this.cartInfos.find((cart) => cart.isDefault)!);
  currentCart = $derived(
    this.cartInfos.find((cart) => cart.id === context.value.cart) ?? this.defaultCart,
  );

  items = $state<ProductInfo[] | undefined>(undefined);
  itemsPromise = $derived<Promise<void>>(
    fetchCartItems(context.value.cart).then((res) => {
      this.items = res;
    }),
  );
}

export const cartService = new CartService();
