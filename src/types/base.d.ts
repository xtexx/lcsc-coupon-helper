export type CatalogInfo = {
  id: number;
  name: string;
};

export type BrandInfo = {
  id: number;
  name: string;
};

export type SPN = string;
export type MPN = string;

export type ProductInfo = {
  spn: SPN;
  name: MPN;
  isMro: boolean;
  brandName?: string;
  catalogName?: string;
  totalPrice?: number;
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
