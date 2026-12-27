export interface CouponInfo {
  couponId: number;
  uuid: string;
  couponName: string;
  couponAmount: number;
  targetUrl: string;
  grantLevel: string; // split by comma, general,bronzemedal,silvermedal,goldmedal,diamondmedal,lmperialcrown
  catalogIds: string; // split by comma
  catalogNames: string; //split by comma
  brandIds: string; //split by comma
  brandNames: string; //split by comma
  minOrderMoney: number;
  orderType: string; //"dos_order" "group_order" "ics_order" "lc_book_order" "mall_order" "oversea_purchase_order" "purchase_group_order" "s2b_order", split by comma
  customerMaxNum: number;
  productCode: string; //split by spaces, C-code
  limitBrandIds: string; //split by comma
  limitBrandNames: string; //split by comma
  couponType: string; //"discount"折扣券"freight""mro_freight"运费"product"商品券（减金额）
  limitProductCodes: string; //split by spaces, C-code
  customerType: string; //"all""plus""student_auth"
  limitRegTime: any; //如果有非null值则报错并忽略
  limitCatalogIds: string; //split by comma
  limitCatalogNames: string; //split by comma
  couponValidBeginTime: string; //2026-12-01 00:00:00
  couponValidEndTime: string;
  couponValidType: string; //"time_scope"，其他值报错并忽略
  useChannel: string; //"all""app"
  couponDiscount: number; // percentage of discount
  maxReliefAmount?: number;
  receiveCustomerNum: number;
  couponActivityName: string;
  isReceive: boolean;
  isUse: boolean;
  isInvalid: boolean;
  totalCouponNum?: number;
}
