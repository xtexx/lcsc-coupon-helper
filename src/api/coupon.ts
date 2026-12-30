import type { CouponInfo, CouponType } from "../service/coupon.svelte.ts";
import { MemberLevel, OrderType } from "../types/base";
import { fetchApi, LcscApiError, parseDate } from "./base";

async function fetchActivityCoupons(): Promise<ApiCouponInfo[]> {
  const result = await fetchApi<ApiActivityCouponResult>(
    "https://activity.szlcsc.com/activity/coupon",
    {
      couponType: "",
      sortColumn: "",
      sortType: "",
      searchValue: "",
      searchCatalogStr: "",
      searchBrandNameStr: "",
      catalogId: "",
    },
  );
  return Object.values(result.couponModelVOListMap).flat();
}

interface ApiActivityCouponResult {
  couponModelVOListMap: Record<string, ApiCouponInfo[]>;
}

async function fetchCouponList(page: number): Promise<ApiCouponListResult> {
  return fetchApi<ApiCouponListResult>("https://activity.szlcsc.com/member/couponList/page", {
    currentPage: page,
    pageSize: 12,
    isExpire: false,
    couponTypeList: "",
    keywords: "",
    couponUseStatus: "no",
  });
}

interface ApiCouponListResult {
  pageVO: {
    dataList: ApiCouponInfo[];
    totalPage: number;
  };
}

async function fetchCouponRule(uuid: string): Promise<ApiCouponInfo> {
  return fetchApi<ApiCouponInfo>("https://activity.szlcsc.com/member/coupon/rule", { uuid });
}

type ApiCouponInfo = Partial<{
  couponId: number;
  couponName: string;
  uuid: string;
  customerCouponId: number;
  couponActivityName: string;
  activityName: string;
  targetUrl: string;

  couponType: string;
  couponAmount: number;
  couponDiscount: number;
  maxReliefAmount: number;

  minOrderMoney: number;
  isOrderActualMoney: boolean;
  useChannel: string;
  grantLevel: string;
  customerType: string;
  orderType: string;
  useCouponOrderType: string;
  customerMaxNum: number;
  catalogIds: string;
  catalogNames: string;
  brandIds: string;
  brandNames: string;
  productCodes: string;
  limitCatalogIds: string;
  limitCatalogNames: string;
  limitBrandIds: string;
  limitBrandNames: string;
  limitProductCodes: string;
  limitRegTime: any;
  couponValidBeginTime: string;
  couponValidEndTime: string;
  couponValidType: string;
  useBeginTime: string;
  useEndTime: string;
  totalCouponNum: number;
  receiveCustomerNum: number;

  isReceive: boolean;
  isUse: boolean;
  isDelete: boolean;
  isInvalid: boolean;
}>;

export function parseCouponInfo(info: ApiCouponInfo): CouponInfo {
  const parseInfo = (ids: any, names: any): { id?: number; name?: string }[] => {
    const idList = String(ids ?? "").split(/[,、]/);
    const nameList = String(names ?? "").split(/[,、]/);
    return ids == null || ids === ""
      ? names == null || names === ""
        ? []
        : nameList.map((name, i) => {
            return { id: idList[i] ? Number(idList[i]) : undefined, name };
          })
      : idList.map((id, i) => {
          return { id: Number(id), name: nameList[i] ?? undefined };
        });
  };

  if (info.limitRegTime != null) {
    throw new Error(`Unsupported limitRegTime in coupon ${info.couponId}: ${info.limitRegTime}`);
  }
  if (info.couponValidType != null && info.couponValidType !== "time_scope") {
    throw new Error(
      `Unsupported couponValidType for coupon ${info.couponId}: ${info.couponValidType}`,
    );
  }

  return {
    id: Number(info.couponId),
    uuid: String(info.uuid ?? ""),
    name: String(info.couponName ?? ""),
    activityName: String(info.couponActivityName ?? info.activityName ?? ""),
    targetUrl: String(info.targetUrl ?? ""),

    type: String(info.couponType ?? "") as CouponType,
    discountPrice: Number(info.couponAmount ?? 0),
    discountRatio: Number(info.couponDiscount ?? 100),
    maxDiscountPrice: info.maxReliefAmount != null ? Number(info.maxReliefAmount) : undefined,

    memberLevels: String(info.grantLevel ?? "general")
      .split(",")
      .map((l) => l as MemberLevel),
    requirePlus: info.customerType === "plus",
    requireStudent: info.customerType === "student_auth",
    requireMobile: info.useChannel === "app",
    orderTypes: info.orderType
      ? String(info.orderType)
          .split(",")
          .map((l) => l as OrderType)
      : info.useCouponOrderType
        ? parseUseCouponOrderType(info.useCouponOrderType)
        : [],
    minPrice: Number(info.minOrderMoney ?? 0),
    matchActualPrice: info.isOrderActualMoney === true,
    maxCountPerCustomer: Number(info.customerMaxNum ?? 1),
    includeCatalogs: parseInfo(info.catalogIds, info.catalogNames),
    includeBrands: parseInfo(info.brandIds, info.brandNames),
    includeProducts: String(info.productCodes ?? "")
      .split(" ")
      .filter((x) => x.length !== 0),
    excludeCatalogs: parseInfo(info.limitCatalogIds, info.limitCatalogNames),
    excludeBrands: parseInfo(info.limitBrandIds, info.limitBrandNames),
    excludeProducts: String(info.limitProductCodes ?? "")
      .split(" ")
      .filter((x) => x.length !== 0),
    validFrom: parseDate(info.couponValidBeginTime ?? info.useBeginTime).getTime(),
    validTo: parseDate(info.couponValidEndTime ?? info.useEndTime).getTime(),
    totalCount: info.totalCouponNum != null ? Number(info.totalCouponNum) : undefined,
    takenCount: info.receiveCustomerNum != null ? Number(info.receiveCustomerNum) : undefined,

    taken: info.isReceive === true || info.customerCouponId != null,
    used: info.isUse === true,
    valid: info.isInvalid !== true && info.isDelete !== true,
  };
}

function parseUseCouponOrderType(ty: string): OrderType[] {
  return ty
    .split("、")
    .map((x) => {
      switch (x) {
        case "现货商品":
          return "mall_order";
        case "C编号订货商品":
        case "P编号订货商品":
          return "lc_book_order";
        case "立创ERP":
          return "ics_order";
        case "S2B订单":
          return "s2b_order";
        case "多人团订单":
          return "purchase_group_order";
        case "海外代购":
          return "oversea_purchase_order";
        case "立推订单":
          return "group_order";
        case "面板打印":
          return "dos_order";
        default:
          console.log(`unknown order type: ${x}`);
          return undefined;
      }
    })
    .filter((x) => x)
    .map((x) => x!);
}

export async function fetchActivityCouponsInfo(): Promise<CouponInfo[]> {
  return (await fetchActivityCoupons())
    .map((apiInfo) => {
      try {
        return parseCouponInfo(apiInfo);
      } catch (err) {
        console.warn(`Ignore invalid coupon ${apiInfo?.couponId}`, err);
        return null;
      }
    })
    .filter((info) => info !== null);
}

export async function fetchTakenCouponsInfo(): Promise<CouponInfo[]> {
  const infos: ApiCouponInfo[] = [];
  let totalPage = 1;
  for (let page = 1; page <= totalPage; page++) {
    const resp = await fetchCouponList(page);
    totalPage = Number(resp.pageVO.totalPage);
    infos.push(...resp.pageVO.dataList);
  }

  const BATCH_SIZE = 4;

  const results: (CouponInfo | undefined)[] = [];
  for (let i = 0; i < infos.length; i += BATCH_SIZE) {
    results.push(
      ...(await Promise.all(
        infos.slice(i, i + BATCH_SIZE).map(async (api) => {
          try {
            const rule = await fetchCouponRule(api.uuid!);

            const merged: Record<string, unknown> = {};
            for (const src of [api, rule]) {
              for (const [k, v] of Object.entries(src)) {
                if (v !== undefined) merged[k] = v;
              }
            }
            return parseCouponInfo(merged as ApiCouponInfo);
          } catch (err) {
            console.warn(`Ignore invalid coupon ${api?.couponId}`, err);
            return undefined;
          }
        }),
      )),
    );
  }
  return results.filter((x) => x !== undefined);
}

export async function takeCoupon(uuid: string): Promise<Date> {
  const resp = await fetch(`https://activity.szlcsc.com/getCoupon/${uuid.toUpperCase()}`, {
    credentials: "include",
  });
  if (!resp.ok) throw new LcscApiError(null, resp.statusText, resp.status);
  const data = (await resp.json()) as {
    result: string;
    msg: string | null;
    useCouponEndDate: string;
  };
  if (data.result !== "success") throw new LcscApiError(null, data.msg, resp.status);
  return parseDate(data.useCouponEndDate);
}
