import { SPN, MPN } from "../types/base";

export type ProductInfo = {
  id?: number;
  spn: SPN;
  name: string;
  mpn: MPN;
  brandName?: string;
  catalogName?: string;
  isMro: boolean;
  mayUseCoupon: boolean;

  stockCount: number; // 库存数量
  splitRatio: number; // 购买数量递增单位
  minBuyCount: number;
  maxBuyCount?: number;

  prices: ProductPriceRange[];
  discount?: ProductDiscountInfo;

  linePrice?: number; // 当前购物车价格
};

export type ProductPriceRange = {
  minCount: number;
  maxCount?: number;
  discount: number; // 折扣，[0, 100]
  price: number;
};

export type ProductDiscountInfo = {
  activityName: string;
  prices: ProductPriceRange[];
};

export class Product {
  info: ProductInfo;

  constructor(info: ProductInfo) {
    this.info = info;
  }
}
