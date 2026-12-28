export type CatalogInfo = {
  id?: number;
  name?: string;
};

export type CatalogTree = {
  id?: number;
  name: string;
  parentId?: number;
  children: CatalogTree[];
};

export type BrandInfo = {
  id?: number;
  name?: string;
};

export type SPN = string;
export type MPN = string;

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

export type UserInfo = {
  customerCode: string;
  nickName: string;
  isPlus: boolean;
  memberLevel: MemberLevel;
};

export type MemberLevel =
  | "general"
  | "bronzemedal"
  | "silvermedal"
  | "goldmedal"
  | "diamondmedal"
  | "lmperialcrown";

export type OrderType =
  | "dos_order"
  | "group_order"
  | "ics_order"
  | "lc_book_order"
  | "mall_order"
  | "oversea_purchase_order"
  | "purchase_group_order"
  | "s2b_order";

export type CartInfo = {
  id: string;
  name: string;
  isDefault: boolean;
};

export type Context = {
  cart: string;
  isPlus: boolean;
  isStudent: boolean;
  isMobile: boolean;
};
