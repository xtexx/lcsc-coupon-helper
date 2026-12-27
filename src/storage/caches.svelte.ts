import { fetchActivityCouponsInfo, fetchTakenCouponsInfo } from "../api/coupon";
import { fetchCurrentUserInfo } from "../api/user";
import { CouponInfo } from "../coupon";
import { UserInfo } from "../types/base";
import { usePersistentStore } from "./storage.svelte";

export async function updateCaches() {
  await updateUserInfoCache();
  await updateActivityCache();
  cacheUpdatedTime.value = Date.now();
}

export const cacheUpdatedTime = usePersistentStore<number>("cached-updated-at", 0);

export const userInfoCache = usePersistentStore<UserInfo>("user-cache", {
  customerCode: "",
  nickName: "",
  isPlus: false,
  memberLevel: "general",
});

export async function updateUserInfoCache() {
  userInfoCache.value = await fetchCurrentUserInfo();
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
