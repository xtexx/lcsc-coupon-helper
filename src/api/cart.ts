import type { ProductInfo } from "../service/product.svelte";
import type { CartInfo, MPN, SPN } from "../types/base";
import { fetchApi } from "./base";

interface ApiCartInfo {
  cartCode: string;
  cartName: string;
  isDefault: boolean;
}

export async function fetchCartInfos(): Promise<CartInfo[]> {
  const infos = await fetchApi<ApiCartInfo[]>("https://cart-api.szlcsc.com/cart/group/list");
  return infos.map((info) => {
    return {
      id: info.cartCode,
      name: info.cartName,
      isDefault: info.isDefault,
    };
  });
}

interface ApiProductInfo {
  isCouponUnavailable: boolean;
  isMro: boolean;
  productId: number;
  productCode: SPN;
  productName: string;
  productModel: MPN;
  splitRatio: number;
  productPriceList: ApiProductPriceList[];
  productType: string;
  minBuyNumber: number;
  maxBuyNumber: number;
  productGradePlateName: string;
  stockNumber: number;
  lineMoney: number;
  priceDiscount?: { discountActivityName: string; priceList: ApiProductDiscountPriceList[] };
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

export async function fetchCartItems(cartId: string): Promise<ProductInfo[]> {
  const infos = await fetchApi<{
    shoppingCartVO: {
      rmbCnShoppingCart: {
        currentlyProductList: ApiProductInfo[];
      };
    };
  }>("https://cart-api.szlcsc.com/cart/display", {
    isInit: true,
    cartCode: cartId,
  });
  return infos.shoppingCartVO.rmbCnShoppingCart.currentlyProductList.map((info) => {
    return {
      id: info.productId,
      spn: info.productCode,
      name: info.productName,
      mpn: info.productModel,
      brandName: info.productGradePlateName,
      catalogName: info.productType,
      isMro: info.isMro,
      mayUseCoupon: !info.isCouponUnavailable,

      stockCount: info.stockNumber,
      splitRatio: info.splitRatio,
      minBuyCount: info.minBuyNumber,
      maxBuyCount: info.maxBuyNumber === -1 ? undefined : info.maxBuyNumber,

      prices: info.productPriceList.map((p) => {
        return {
          minCount: p.startPurchasedNumber * info.splitRatio,
          maxCount:
            p.endPurchasedNumber === -1 ? undefined : p.endPurchasedNumber * info.splitRatio,
          discount: 100,
          price: p.productPrice,
        };
      }),
      discount: info.priceDiscount
        ? {
            activityName: info.priceDiscount.discountActivityName,
            prices: info.priceDiscount.priceList.map((p) => {
              return {
                minCount: p.spNumber * info.splitRatio,
                maxCount: p.epNumber === -1 ? undefined : p.epNumber * info.splitRatio,
                discount: Math.floor(p.discount * 100),
                price: p.price,
              };
            }),
          }
        : undefined,

      linePrice: info.lineMoney,
    };
  });
}
