import { request } from "@/services/http";
import type { ProductSummary } from "@/types";
import type {
  ApiCategory,
  ApiCategoryList,
  ApiProduct,
  ApiProductPage,
  CategorySummary,
  ProductPage,
} from "./product.types";

/**
 * GET API reads for the catalog: /api/products.json and /api/categories.json.
 * JSON is loaded once at app boot so page services can stay synchronous.
 */
interface CatalogCache {
  page: ProductPage;
  categories: CategorySummary[];
}

let cache: CatalogCache | null = null;

export function toProductSummary(item: ApiProduct): ProductSummary {
  return {
    ...item,
    image: item.image.src,
    imageVariants: item.image.variants,
  };
}

function toCategory(item: ApiCategory): CategorySummary {
  return {
    ...item,
    image: item.image.src,
    imageVariants: item.image.variants,
  };
}

export async function preloadProducts(): Promise<void> {
  const [page, categoryList] = await Promise.all([
    request<ApiProductPage>("/api/products.json"),
    request<ApiCategoryList>("/api/categories.json"),
  ]);
  cache = {
    page: {
      items: page.items.map(toProductSummary),
      totalCount: page.totalCount,
    },
    categories: categoryList.items.map(toCategory),
  };
}

function readCache(): CatalogCache {
  if (!cache) throw new Error("Catalog API data is not loaded yet");
  return cache;
}

export function listProducts(): ProductPage {
  return readCache().page;
}

export function listCategories(): CategorySummary[] {
  return readCache().categories;
}

export function getProduct(id: string): ProductSummary | null {
  return readCache().page.items.find((product) => product.id === id) ?? null;
}
