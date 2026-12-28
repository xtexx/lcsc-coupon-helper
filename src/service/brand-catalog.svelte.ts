import { fetchCatalogsOfBrand } from "../api/stock";
import type { BrandInfo, CatalogInfo, CatalogTree } from "../types/base";
import type { CouponInfo } from "./coupon.svelte";
import type { ProductInfo } from "./product.svelte";

export type BrandCatalogCombination = {
  brand: BrandInfo;
  catalog: CatalogInfo;
};

export type BrandCatalogNode = {
  key: string;
  name: string;
  id?: number;
  combination?: BrandCatalogCombination;
  children: BrandCatalogNode[];
};

export type BrandCatalogGroup = {
  key: string;
  brand: BrandInfo;
  name: string;
  nodes: BrandCatalogNode[];
  combinations: BrandCatalogCombination[];
};

export function combinationKey(combination: BrandCatalogCombination): string {
  const { brand, catalog } = combination;
  return `${brand.id ?? brand.name ?? ""}:${catalog.id ?? catalog.name ?? ""}`;
}

export function formatBrand(brand: BrandInfo): string {
  return brand.name ?? (brand.id != null ? `品牌${brand.id}` : "未知品牌");
}

export function formatCatalog(catalog: CatalogInfo): string {
  if (catalog.id === -1) return "所有MRO";
  if (catalog.id === -2) return "所有元器件";
  return catalog.name ?? (catalog.id != null ? `分类${catalog.id}` : "未知分类");
}

export function matchesCombination(
  combination: BrandCatalogCombination,
  product: ProductInfo,
): boolean {
  const { brand, catalog } = combination;
  if (brand.name != null && brand.name !== product.brandName) return false;
  if (catalog.id === -1) return product.isMro;
  if (catalog.id === -2) return !product.isMro;
  return catalog.name == null || catalog.name === product.catalogName;
}

function sameBrand(a: BrandInfo, b: BrandInfo): boolean {
  if (a.id != null && b.id != null) return a.id === b.id;
  return a.name != null && a.name === b.name;
}

function sameCatalog(a: CatalogInfo, b: CatalogInfo): boolean {
  if (a.id != null && b.id != null) return a.id === b.id;
  return a.name != null && a.name === b.name;
}

function isAnyCategory(catalog: CatalogInfo): boolean {
  return catalog.id === -1 || catalog.id === -2;
}

function catalogAllowed(catalog: CatalogInfo, info: CouponInfo): boolean {
  if (
    info.includeCatalogs.length !== 0 &&
    !info.includeCatalogs.some((c) => isAnyCategory(c) || sameCatalog(c, catalog))
  )
    return false;
  return !info.excludeCatalogs.some((c) => !isAnyCategory(c) && sameCatalog(c, catalog));
}

function leafCatalogs(tree: CatalogTree[]): CatalogInfo[] {
  const result: CatalogInfo[] = [];
  const walk = (nodes: CatalogTree[]) => {
    for (const node of nodes) {
      if (node.children.length === 0) result.push({ id: node.id, name: node.name });
      else walk(node.children);
    }
  };
  walk(tree);
  return result;
}

function pruneTree(
  nodes: CatalogTree[],
  byId: Map<number, BrandCatalogCombination>,
  byName: Map<string, BrandCatalogCombination>,
): BrandCatalogNode[] {
  const result: BrandCatalogNode[] = [];
  for (const node of nodes) {
    const combination = (node.id != null ? byId.get(node.id) : undefined) ?? byName.get(node.name);
    const children = pruneTree(node.children, byId, byName);
    if (!combination && children.length === 0) continue;
    result.push({
      key: combination ? combinationKey(combination) : `node:${node.id ?? node.name}`,
      name: combination ? formatCatalog(combination.catalog) : node.name,
      id: node.id,
      combination,
      children,
    });
  }
  return result;
}

function buildNodes(
  tree: CatalogTree[],
  combinations: BrandCatalogCombination[],
): BrandCatalogNode[] {
  const byId = new Map<number, BrandCatalogCombination>();
  const byName = new Map<string, BrandCatalogCombination>();
  for (const combination of combinations) {
    const { id, name } = combination.catalog;
    if (id != null) byId.set(id, combination);
    if (name != null) byName.set(name, combination);
  }

  const nodes = pruneTree(tree, byId, byName);
  const used = new Set<string>();
  const collect = (list: BrandCatalogNode[]) => {
    for (const node of list) {
      if (node.combination) used.add(node.key);
      collect(node.children);
    }
  };
  collect(nodes);

  const extra: BrandCatalogNode[] = combinations
    .filter((c) => !used.has(combinationKey(c)))
    .map((c) => ({
      key: combinationKey(c),
      name: formatCatalog(c.catalog),
      id: c.catalog.id,
      combination: c,
      children: [],
    }));

  return extra.length > 0 ? [...nodes, ...extra] : nodes;
}

export async function buildBrandCatalogGroups(
  info: CouponInfo,
  tree: CatalogTree[],
): Promise<BrandCatalogGroup[]> {
  const brands: BrandInfo[] =
    info.includeBrands.length === 1 // 多个brand无法补全brand ID
      ? info.includeBrands
          .filter((b) => b.id != null || b.name != null)
          .filter((brand) => !info.excludeBrands.some((b) => sameBrand(b, brand)))
          .map((b) => {
            const id = info.targetUrl.match(/https:\/\/list.szlcsc.com\/brand\/(\d+)\.html/)?.[1];
            return { id: id ? Number(id) : b.id, name: b.name };
          })
      : [{ name: "不限品牌" }];

  const groups = await Promise.all(
    brands.map(async (brand) => {
      const catalogs = brand.id != null ? await fetchCatalogsOfBrand(brand.id) : leafCatalogs(tree);
      const usable = catalogs.filter((c) => catalogAllowed(c, info));
      const combinations: BrandCatalogCombination[] = usable.map((catalog) => ({ brand, catalog }));
      return { brand, combinations, nodes: buildNodes(tree, combinations) };
    }),
  );

  return groups
    .filter((group) => group.combinations.length > 0)
    .map((group) => ({
      key: `brand:${group.brand.id ?? group.brand.name ?? ""}`,
      brand: group.brand,
      name: formatBrand(group.brand),
      nodes: group.nodes,
      combinations: group.combinations,
    }));
}
