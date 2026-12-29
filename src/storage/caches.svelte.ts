import { fetchActivityCouponsInfo, fetchTakenCouponsInfo } from "../api/coupon";
import { fetchStockCatalogTree } from "../api/stock";
import { fetchCurrentUserInfo } from "../api/user";
import { cartService } from "../service/cart.svelte.ts";
import { CouponInfo } from "../service/coupon.svelte.ts";
import { CatalogTree, Context, UserInfo } from "../types/base";
import { usePersistentStore } from "./storage.svelte";

export const context = usePersistentStore<Context>("context", {
  debug: false,
  cart: "",
  isPlus: false,
  isStudent: false,
  isMobile: false,
});

export async function updateCaches() {
  await updateUserInfoCache();
  await updateActivityCache();
  await cartService.updateCache();
  await updateCatalogTree();
  cacheUpdatedTime.value = Date.now();
}

export const cacheUpdatedTime = usePersistentStore<number>("cached-updated-at", 0);

export const userInfo = usePersistentStore<UserInfo>("user-cache", {
  customerCode: "",
  nickName: "",
  isPlus: false,
  memberLevel: "general",
});

export async function updateUserInfoCache() {
  const prevIsPlus = userInfo.value.isPlus;
  userInfo.value = await fetchCurrentUserInfo();
  if (prevIsPlus !== userInfo.value.isPlus) {
    context.value.isPlus = userInfo.value.isPlus;
  }
}

export type ActivityCache = {
  activityCoupons?: CouponInfo[];
  takenCoupons?: CouponInfo[];
};

export const activityCache = usePersistentStore<ActivityCache>("activity-cache", {});

export async function updateActivityCache() {
  activityCache.value = {
    activityCoupons: await fetchActivityCouponsInfo(),
    takenCoupons: await fetchTakenCouponsInfo(),
  };
}

export const catalogTree = usePersistentStore<CatalogTree[]>("catalog-tree", []);

export async function updateCatalogTree() {
  catalogTree.value = await fetchStockCatalogTree();
}
