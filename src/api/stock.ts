import type { ProductInfo } from "../service/product.svelte";
import type { CatalogInfo, CatalogTree } from "../types/base";
import { fetchApi, type QueryParams } from "./base";

export async function fetchCatalogsOfBrand(id: number): Promise<CatalogInfo[]> {
  const infos = await fetchApi<
    {
      catalogId: number;
      catalogName: string;
    }[]
  >("https://www.szlcsc.com/www/brand/catagory", {
    brandId: id,
  });
  return (infos ?? []).map(({ catalogId, catalogName }) => ({
    id: catalogId,
    name: catalogName,
  }));
}

function parseCatalogTree(info: ApiStockCatalogList): CatalogTree {
  return {
    id: info.catalogId ?? info.mroCatalogId ?? undefined,
    name: info.catalogName,
    parentId: info.parentId ?? undefined,
    children: (info.sonCatalogList ?? []).map(parseCatalogTree),
  };
}

interface ApiStockCatalogList {
  catalogId: number | null;
  catalogName: string;
  parentId: number | null;
  mroCatalogId: number | null;
  sonCatalogList: ApiStockCatalogList[] | null;
}

export async function fetchStockCatalogTree(): Promise<CatalogTree[]> {
  const result = await fetchApi<Record<string, ApiStockCatalogList>>(
    "https://staticdata.szlcsc.com/common/data/resource-catalog-list-new.json",
    {},
    { credentials: "omit" },
  );
  return Object.values(result).map(parseCatalogTree);
}

interface ApiSearchProduct {
  productVO: {
    productId: string;
    productCode: string;
    productName: string;
    productType: string;
    productGradePlateName: string;
    productModel: string;
    convesionRatio: number;
    minBuyNumber: number;
    maxBuyNumber: number;
    stockNumber: number;
    productPriceList: ApiProductPriceList[];
  };
  priceDiscount?: {
    discountActivityName: string;
    priceList: ApiProductDiscountPriceList[];
  };
  isMro: boolean;
  isCouponUnavailable: boolean;
}

interface ApiProductPriceList {
  startPurchasedNumber: number;
  endPurchasedNumber: number;
  productPrice: number;
}

interface ApiProductDiscountPriceList {
  spNumber: number;
  epNumber: number;
  discount: number;
  price: number;
}

function parseSearchProduct(info: ApiSearchProduct): ProductInfo {
  const product = info.productVO;
  return {
    id: Number(product.productId),
    spn: product.productCode,
    name: product.productName,
    mpn: product.productModel,
    brandName: product.productGradePlateName,
    catalogName: product.productType,
    isMro: info.isMro,
    mayUseCoupon: !info.isCouponUnavailable,

    stockCount: product.stockNumber,
    splitRatio: product.convesionRatio,
    minBuyCount: product.minBuyNumber,
    maxBuyCount: product.maxBuyNumber === -1 ? undefined : product.maxBuyNumber,

    prices: product.productPriceList.map((p) => ({
      minCount: p.startPurchasedNumber * product.convesionRatio,
      maxCount:
        p.endPurchasedNumber === -1 ? undefined : p.endPurchasedNumber * product.convesionRatio,
      discount: 100,
      price: p.productPrice,
    })),
    discount: info.priceDiscount
      ? {
          activityName: info.priceDiscount.discountActivityName,
          prices: info.priceDiscount.priceList.map((p) => ({
            minCount: p.spNumber * product.convesionRatio,
            maxCount: p.epNumber === -1 ? undefined : p.epNumber * product.convesionRatio,
            discount: Math.floor(p.discount * 100),
            price: p.price,
          })),
        }
      : undefined,
  };
}

export async function searchProducts(
  catalogId: number,
  brandId: number,
  pageCount = 1,
): Promise<ProductInfo[]> {
  const params: QueryParams = {
    pageSize: 30,
    catalogIdFilter: catalogId,
    brandIdFilter: brandId,
    standardFilter: "",
    brandPlaceFilter: "",
    labelFilter: "",
    arrangeFilter: "",
    smtLabelFilter: "",
    spotFilter: 0, // 现货
    discountFilter: 1, // 不过滤折扣
    startPrice: "",
    endPrice: "",
    sortNumber: 1, // 价格从低到高
    queryParameterValue: "",
    lastParamName: "",
    keyword: "",
    secondKeyword: "",
    hasDataFile: false,
    demandNumber: "",
    satisfyStockType: "",
  };
  const products: ProductInfo[] = [];
  for (let currentPage = 1; currentPage <= pageCount; currentPage++) {
    const { searchResult } = await fetchApi<{
      searchResult: { productRecordList: ApiSearchProduct[]; countPage: number };
    }>("https://list.szlcsc.com/brand/product", { ...params, currentPage });
    products.push(...searchResult.productRecordList.map(parseSearchProduct));
    if (currentPage >= searchResult.countPage) break;
  }
  return products;
}
