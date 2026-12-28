import type { CatalogInfo, CatalogTree } from "../types/base";
import { fetchApi } from "./base";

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
