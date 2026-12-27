import { activityCache } from "./storage/caches.svelte";
import type {
  BrandInfo,
  CatalogInfo,
  MemberLevel,
  OrderType,
  ProductInfo,
  SPN,
  UserInfo,
} from "./types/base";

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
  includeCatalogs: CatalogInfo[];
  includeBrands: BrandInfo[];
  includeProducts: SPN[];
  excludeCatalogs: CatalogInfo[];
  excludeBrands: BrandInfo[];
  excludeProducts: SPN[];
  validFrom?: Date;
  validTo?: Date;
  totalCount?: number;
  takenCount?: number;
  maxCountPerCustomer: number;

  // 状态
  taken: boolean;
  used: boolean;
  valid: boolean;
};

export type CouponType = "discount" | "freight" | "mro_freight" | "product";

export class Coupon {
  info: CouponInfo;

  constructor(info: CouponInfo) {
    this.info = info;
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
    return (
      this.info.includeProducts.includes(product.spn) ||
      this.info.includeBrands.some((brand) => Coupon.matchesBrand(brand, product)) ||
      this.info.includeCatalogs.some((catalog) => Coupon.matchesCatalog(catalog, product))
    );
  }

  private isExcluded(product: ProductInfo): boolean {
    return (
      this.info.excludeProducts.includes(product.spn) ||
      this.info.excludeBrands.some((brand) => Coupon.matchesBrand(brand, product)) ||
      this.info.excludeCatalogs.some((catalog) => Coupon.matchesCatalog(catalog, product))
    );
  }

  mayUseOnProduct(user: UserInfo, product: ProductInfo): boolean {
    const info = this.info;

    // 会员等级
    if (
      !info.memberLevels.includes(user.memberLevel as MemberLevel) &&
      !info.memberLevels.includes("general")
    )
      return false;

    // Plus
    if (info.requirePlus && !user.isPlus) return false;

    // 学生认证 & 移动端
    if (info.requireStudent || info.requireMobile) return false;

    // 订单类型
    if (!info.orderTypes.includes("dos_order")) return false;

    // 有效期
    const now = new Date();
    if (info.validFrom && now < info.validFrom) return false;
    if (info.validTo && now > info.validTo) return false;

    // 排除产品
    if (this.isExcluded(product)) return false;

    // 运费券，跳过included检查
    if (info.type === "freight") return !product.isMro;
    if (info.type === "mro_freight") return product.isMro;

    return this.isIncluded(product);
  }

  applyOnCart(
    user: UserInfo,
    products: ProductInfo[],
  ): { applied: boolean; reducedMoney: number; needMoney: number } {
    let accumulatedPrice = 0;
    for (const product of products) {
      if (this.mayUseOnProduct(user, product)) {
        accumulatedPrice += product.totalPrice ?? 0;
      }
    }
    const applied = accumulatedPrice < this.info.minPrice;
    const needMoney = applied ? 0 : this.info.minPrice - accumulatedPrice;
    const rawAccumulatedPrice = accumulatedPrice;
    if (!applied) accumulatedPrice = this.info.minPrice;

    let reducedMoney =
      this.info.discountPrice +
      Math.floor(accumulatedPrice * (100 - this.info.discountRatio)) / 100;
    if (this.info.maxDiscountPrice)
      reducedMoney = Math.min(reducedMoney, this.info.maxDiscountPrice);

    if (!applied) reducedMoney = rawAccumulatedPrice - (accumulatedPrice - reducedMoney);
    return { applied, reducedMoney, needMoney };
  }

  canTake(user: UserInfo): boolean {
    const info = this.info;

    // Plus
    if (info.requirePlus && !user.isPlus) return false;

    // 学生认证 & 移动端
    if (info.requireStudent || info.requireMobile) return false;

    // 剩余数量
    if (info.takenCount && info.totalCount && info.takenCount >= info.totalCount) return false;

    // 已领取数量
    if (activityCache.value.takenCoupons) {
      const takenCount = activityCache.value.takenCoupons.filter((c) => c.id === info.id).length;
      if (takenCount >= info.maxCountPerCustomer) return false;
    }

    return true;
  }
}
