export type ActivityCache = {
  lastUpdated: string;
  coupons: CouponInfo[];
};

export type CatalogInfo = {
  id: number;
  name: string;
};

export type BrandInfo = {
  id: number;
  name: string;
};

export type SPN = string;

export type CouponInfo = {
  id: number;
  uuid: string;
  name: string;
  activityName: string;
  targetUrl: string;

  // 减免
  type: string; //"discount"折扣券（按比例打折） "freight""mro_freight"运费 "product"商品券（减金额）
  discountPrice: number; //amount，价格，对于打折券为0，对于运费和商品券非0
  discountRatio: number; // percentage of discount例如95打95折
  maxDiscountPrice: any; //maxReliefAmount

  // 条件
  userLevels: string[];
  requirePlus: boolean; //customerType
  requireStudent: boolean; //customerType
  requireMobile: boolean; //useChannel==app
  orderTypes: string[];
  minPrice: number;
  maxCountPerCustomer: number; // customerMaxNum
  includeCatalogs: CatalogInfo[]; // from catalogIds
  includeBrands: BrandInfo[]; // from brandIds brandNames
  includeProducts: SPN[];
  excludeCatalogs: CatalogInfo[];
  excludeBrands: BrandInfo[]; //from limitBrandIds
  excludeProducts: SPN[];
  validFrom?: Date; //2026-12-01 00:00:00
  validTo?: Date;
  totalCount?: number;
  takenCount: number;

  // 状态
  taken: boolean; //isReceive
  used: boolean; // isUse
  valid: boolean; // !isInvalid
};
