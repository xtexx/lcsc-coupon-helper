import { fetchCartInfos, fetchCartItems } from "../api/cart";
import { activityCache, context, userInfo } from "../storage/caches.svelte";
import { usePersistentStore } from "../storage/storage.svelte";
import { CartInfo } from "../types/base";
import { Coupon } from "./coupon.svelte";
import { ProductInfo } from "./product.svelte";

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
  itemsRefresh = $state(0);
  itemsPromise = $derived.by<Promise<void>>(() => {
    void this.itemsRefresh;
    return fetchCartItems(context.value.cart).then((res) => {
      this.items = res;
    });
  });

  couponApplyInfos = $derived.by(() => {
    const products = this.items;
    if (!products) return [];
    const user = userInfo.value;
    return (activityCache.value.takenCoupons ?? []).map((info) => ({
      info,
      result: new Coupon(info).applyOnCart(user, products),
    }));
  });

  appliedCoupons = $derived(this.couponApplyInfos.filter(({ result }) => result.applied));

  totalLinePrice = $derived(
    Math.floor((this.items?.reduce((a, b) => a + (b.linePrice ?? 0), 0) ?? 0) * 100) / 100,
  );
  totalItemsCouponPrice = $derived(
    this.appliedCoupons
      .filter(({ result }) => !result.freight)
      .reduce((a, b) => a + (b.result.savedMoney ?? 0), 0) ?? 0,
  );
  finalItemsPrice = $derived(
    Math.floor((this.totalLinePrice - this.totalItemsCouponPrice) * 100) / 100,
  );
  totalFreightCouponPrice = $derived(
    this.appliedCoupons
      .filter(({ result }) => result.freight)
      .reduce((a, b) => a + (b.result.savedMoney ?? 0), 0) ?? 0,
  );
}

export const cartService = new CartService();
