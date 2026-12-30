import { activityCache, context, userInfo } from "../storage/caches.svelte";
import type {
  BrandInfo,
  CatalogInfo,
  MemberLevel,
  MPN,
  OrderType,
  SPN,
  UserInfo,
} from "../types/base";
import { cartService } from "./cart.svelte";
import type { ProductInfo } from "./product.svelte";

export type CouponInfo = {
  id: number;
  uuid: string;
  name: string;
  activityName: string;
  targetUrl: string;

  // 减免
  type: CouponType;
  discountPrice: number;
  discountRatio: number;
  maxDiscountPrice?: number;

  // 条件
  memberLevels: MemberLevel[];
  requirePlus: boolean;
  requireStudent: boolean;
  requireMobile: boolean;
  orderTypes: OrderType[];
  minPrice: number;
  matchActualPrice: boolean;
  includeCatalogs: CatalogInfo[];
  includeBrands: BrandInfo[];
  includeProducts: SPN[];
  excludeCatalogs: CatalogInfo[];
  excludeBrands: BrandInfo[];
  excludeProducts: SPN[];
  validFrom?: number;
  validTo?: number;
  totalCount?: number;
  takenCount?: number;
  maxCountPerCustomer: number;

  // 状态
  taken: boolean;
  used: boolean;
  valid: boolean;
};

export type CouponType = "discount" | "freight" | "mro_freight" | "product";

export type CouponResult = {
  applied: boolean;
  appliedPrice: number;
  appliedProducts: Array<{
    spn: SPN;
    name: string;
    mpn: MPN;
  }>;
  savedMoney: number;
  needMoney: number;
};

export class Coupon {
  info: CouponInfo;

  constructor(info: CouponInfo) {
    this.info = info;
  }

  get isFreightCoupon() {
    return this.info.type === "freight" || this.info.type === "mro_freight";
  }

  private static matchesCatalog(catalog: CatalogInfo, product: ProductInfo): boolean {
    if (catalog.id === -1) return product.isMro;
    if (catalog.id === -2) return !product.isMro;
    return product.catalogName == null || catalog.name === product.catalogName;
  }

  private static matchesBrand(brand: BrandInfo, product: ProductInfo): boolean {
    return product.brandName == null || brand.name === product.brandName;
  }

  private isIncluded(product: ProductInfo): boolean {
    if (this.info.includeProducts.includes(product.spn)) return true;

    if (
      this.info.includeBrands.length !== 0 &&
      this.info.includeBrands.every((c) => !Coupon.matchesBrand(c, product))
    )
      return false;
    if (
      this.info.includeCatalogs.length !== 0 &&
      this.info.includeCatalogs.every((c) => !Coupon.matchesCatalog(c, product))
    )
      return false;
    return true;
  }

  private isExcluded(product: ProductInfo): boolean {
    if (this.info.excludeProducts.includes(product.spn)) return true;
    if (this.info.excludeBrands.some((c) => Coupon.matchesBrand(c, product))) return true;
    if (this.info.excludeCatalogs.some((c) => Coupon.matchesCatalog(c, product))) return true;
    return false;
  }

  matchMemberLevel(user: UserInfo): boolean {
    return (
      this.info.memberLevels.includes(user.memberLevel as MemberLevel) ||
      this.info.memberLevels.includes("general")
    );
  }

  canUseOn(user: UserInfo, product: ProductInfo): boolean {
    const info = this.info;

    // 不可用券商品
    if (!product.mayUseCoupon) return false;

    // 会员等级
    if (
      !info.memberLevels.includes(user.memberLevel as MemberLevel) &&
      !info.memberLevels.includes("general")
    )
      return false;

    // Plus & 学生认证 & 移动端
    if (info.requirePlus && !context.value.isPlus) return false;
    if (info.requireStudent && !context.value.isStudent) return false;
    if (info.requireMobile && !context.value.isMobile) return false;

    // 订单类型
    if (!info.orderTypes.includes("mall_order")) return false;

    // 有效期
    const now = Date.now();
    if (info.validFrom && now < info.validFrom) return false;
    if (info.validTo && now > info.validTo) return false;

    // 排除产品
    if (this.isExcluded(product)) return false;

    // 运费券，跳过included检查
    if (info.type === "freight" && product.isMro) return false;
    if (info.type === "mro_freight" && !product.isMro) return false;

    return this.isIncluded(product);
  }

  applyOnCart(user: UserInfo, products: ProductInfo[]): CouponResult {
    let actualPrice = 0,
      appliedProductIds = [];
    for (const product of products) {
      if (this.canUseOn(user, product)) {
        actualPrice += Math.max(Math.floor((product.linePrice ?? 0) * 100), 0);
        appliedProductIds.push({ spn: product.spn, name: product.name, mpn: product.mpn });
      }
    }

    const minPrice = Math.floor(this.info.minPrice * 100);
    const discountPrice = Math.floor(this.info.discountPrice * 100);
    const applied = actualPrice >= minPrice;
    const needMoney = applied ? 0 : minPrice - actualPrice;
    const effectivePrice = applied ? actualPrice : minPrice;

    let ruleSaved =
      discountPrice + Math.floor((effectivePrice * (100 - this.info.discountRatio)) / 100);
    if (this.info.maxDiscountPrice != null) {
      ruleSaved = Math.min(ruleSaved, Math.floor(this.info.maxDiscountPrice * 100));
    }
    ruleSaved = Math.min(ruleSaved, effectivePrice);

    // 净收益
    const savedMoney = applied ? ruleSaved : ruleSaved - needMoney;

    return {
      applied,
      appliedPrice: actualPrice / 100,
      appliedProducts: appliedProductIds,
      savedMoney: savedMoney / 100,
      needMoney: needMoney / 100,
    };
  }

  canTake(user: UserInfo): boolean {
    const info = this.info;

    // 会员等级
    if (
      !info.memberLevels.includes(user.memberLevel as MemberLevel) &&
      !info.memberLevels.includes("general")
    )
      return false;

    // Plus & 学生认证 & 移动端
    if (info.requirePlus && !context.value.isPlus) return false;
    if (info.requireStudent && !context.value.isStudent) return false;
    if (info.requireMobile && !context.value.isMobile) return false;

    // 剩余数量
    if (info.takenCount && info.totalCount && info.takenCount >= info.totalCount) return false;

    // 已领取数量
    if (info.taken || info.used) return false;

    return true;
  }
}

export class CouponService {
  allCoupons = $derived([
    ...(activityCache.value.takenCoupons ?? []).map((info) => ({
      info,
      taken: true,
      coupon: new Coupon(info),
    })),
    ...(activityCache.value.activityCoupons ?? [])
      .filter((info) => new Coupon(info).canTake(userInfo.value))
      .map((info) => ({ info, taken: false, coupon: new Coupon(info) })),
  ]);

  nonFreightResults = $derived(
    this.allCoupons
      .filter(({ coupon }) => !coupon.isFreightCoupon)
      .map((r) => ({
        result: this.applyOnCart(r.coupon),
        ...r,
      })),
  );
  freightResults = $derived(
    this.allCoupons
      .filter(({ coupon }) => coupon.isFreightCoupon)
      .map((r) => ({
        result: this.applyOnCart(r.coupon),
        ...r,
      })),
  );
  couponResults = $derived([...this.nonFreightResults, ...this.freightResults]);

  appliedCouponResults = $derived.by(() => {
    return this.couponResults.filter(({ taken, result }) => taken && result.applied);
  });

  suggestions = $derived.by(() => {
    return this.couponResults
      .filter(({ taken, result }) => !taken || !result.applied)
      .filter(({ result }) => result.savedMoney >= 0)
      .filter(({ info }) => info.orderTypes.includes("mall_order"))
      .sort((a, b) => b.result.savedMoney - a.result.savedMoney)
      .sort((a, b) => Number(b.result.applied) - Number(a.result.applied));
  });

  applyOnCart(coupon: Coupon): CouponResult {
    if (coupon.isFreightCoupon && coupon.info.matchActualPrice) {
      return coupon.applyOnCart(userInfo.value, [
        {
          spn: "VIRTUAL:CART",
          name: "购物车结算",
          mpn: "购物车结算",
          isMro: coupon.info.type === "mro_freight",
          mayUseCoupon: true,
          stockCount: 1,
          splitRatio: 1,
          minBuyCount: 1,
          maxBuyCount: 1,
          prices: [
            {
              minCount: 0,
              discount: 100,
              price: cartService.finalItemsPrice,
            },
          ],
          linePrice: cartService.finalItemsPrice,
        },
      ]);
    }
    return coupon.applyOnCart(userInfo.value, cartService.items ?? []);
  }
}

export const couponService = new CouponService();
