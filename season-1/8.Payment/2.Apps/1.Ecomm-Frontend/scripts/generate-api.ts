/**
 * Generates the GET API JSON files into public/api from the current mocks.
 * Image fields become { src, width, height, variants } built by scanning
 * public/compressed-images, so only sizes that really exist are listed.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  brandName,
  brandTagline,
  categories,
  defaultLocationId,
  footerColumns,
  footerLegal,
  homeCategoryCopy,
  homeHeroSlides,
  homePopularSearches,
  homeTestimonials,
  homeTrendingCopy,
  homeTrustItems,
  locations,
  products,
  suggestions,
} from "../src/mocks/index";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const PUBLIC_DIR = join(ROOT, "public");
const API_DIR = join(PUBLIC_DIR, "api");
const IMAGE_ROOT = "/compressed-images";
const DEFAULT_IMAGE = `${IMAGE_ROOT}/compressed/default.webp`;
const TIERS = ["compressed", "mobile", "tablet", "desktop"] as const;

interface ImageSize {
  width: number;
  height: number;
}

interface ApiImage {
  src: string;
  width: number;
  height: number;
  variants: { url: string; width: number; tier: string }[];
}

function webpSize(file: string): ImageSize | null {
  const buf = readFileSync(file);
  if (
    buf.length < 30 ||
    buf.toString("ascii", 0, 4) !== "RIFF" ||
    buf.toString("ascii", 8, 12) !== "WEBP"
  ) {
    return null;
  }
  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8X") {
    return {
      width: 1 + buf.readUIntLE(24, 3),
      height: 1 + buf.readUIntLE(27, 3),
    };
  }
  if (chunk === "VP8 ") {
    return {
      width: buf.readUInt16LE(26) & 0x3fff,
      height: buf.readUInt16LE(28) & 0x3fff,
    };
  }
  if (chunk === "VP8L") {
    const bits = buf.readUInt32LE(21);
    return {
      width: (bits & 0x3fff) + 1,
      height: ((bits >> 14) & 0x3fff) + 1,
    };
  }
  return null;
}

function defaultImage(): ApiImage {
  return {
    src: DEFAULT_IMAGE,
    width: 512,
    height: 512,
    variants: [{ url: DEFAULT_IMAGE, width: 512, tier: "compressed" }],
  };
}

function imageAsset(sourceUrl: string): ApiImage {
  const fileName = sourceUrl.split("/").pop();
  if (!fileName) return defaultImage();

  const found: { tier: string; url: string; width: number; height: number }[] =
    [];
  for (const tier of TIERS) {
    const url = `${IMAGE_ROOT}/${tier}/${fileName}`;
    const abs = join(PUBLIC_DIR, url);
    if (!existsSync(abs)) continue;
    const size = webpSize(abs);
    if (!size) continue;
    found.push({ tier, url, ...size });
  }
  if (found.length === 0) return defaultImage();

  found.sort((a, b) => a.width - b.width);
  const fallback =
    found.find((item) => item.tier === "compressed") ?? found[found.length - 1];
  return {
    src: fallback.url,
    width: fallback.width,
    height: fallback.height,
    variants: found.map((item) => ({
      url: item.url,
      width: item.width,
      tier: item.tier,
    })),
  };
}

function writeJson(relativePath: string, data: unknown): void {
  const file = join(API_DIR, relativePath);
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 2));
}

const heroSource: Record<string, string> = {
  electronics: `${IMAGE_ROOT}/compressed/electronics.webp`,
  fashion: `${IMAGE_ROOT}/compressed/fashion.webp`,
  home: `${IMAGE_ROOT}/compressed/home.webp`,
  beauty: `${IMAGE_ROOT}/compressed/beauty.webp`,
};

const apiProducts = products.map((product) => ({
  ...product,
  image: imageAsset(product.image),
}));

const apiCategories = categories.map((category) => ({
  ...category,
  image: imageAsset(category.image),
}));

const BESTSELLER_LIMIT = 8;
const NEW_ARRIVAL_LIMIT = 10;
const TRENDING_LIMIT = 5;

const apiHomeCategories = homeCategoryCopy.map((copy) => {
  const category = apiCategories.find((item) => item.id === copy.id);
  return {
    id: copy.id,
    name: category?.name ?? copy.id,
    count: apiProducts.filter((product) => product.category === copy.id).length,
    image: category?.image ?? defaultImage(),
    caption: copy.caption,
  };
});

const bestSellers = apiProducts
  .filter((product) => product.inStock && product.tag === "bestseller")
  .sort((left, right) => right.reviewCount - left.reviewCount)
  .slice(0, BESTSELLER_LIMIT);

const newArrivals = apiProducts
  .filter((product) => product.inStock && product.tag === "new")
  .sort((left, right) => right.reviewCount - left.reviewCount)
  .slice(0, NEW_ARRIVAL_LIMIT);

function rankProducts(items: typeof apiProducts) {
  return [...items].sort(
    (left, right) =>
      right.rating * right.reviewCount - left.rating * left.reviewCount,
  );
}

writeJson("products.json", {
  items: apiProducts,
  totalCount: apiProducts.length,
});

for (const product of apiProducts) {
  const related = apiProducts
    .filter(
      (item) => item.category === product.category && item.id !== product.id,
    )
    .slice(0, 4);
  writeJson(`products/${product.id}.json`, { product, related });
}

writeJson("categories.json", { items: apiCategories });

writeJson("home.json", {
  heroSlides: homeHeroSlides.map((slide) => ({
    ...slide,
    image: imageAsset(heroSource[slide.art]),
  })),
  popularSearches: homePopularSearches,
  trustItems: homeTrustItems,
});

writeJson("home-categories.json", { items: apiHomeCategories });

writeJson("home-best-sellers.json", { items: bestSellers });

writeJson("home-new-arrivals.json", { items: newArrivals });

for (const copy of homeTrendingCopy) {
  const ranked = rankProducts(
    apiProducts.filter(
      (product) => product.inStock && product.category === copy.id,
    ),
  ).slice(0, TRENDING_LIMIT);
  writeJson(`home-trending/${copy.id}.json`, {
    id: copy.id,
    label: copy.label,
    caption: copy.caption,
    products: ranked,
  });
}

writeJson("home-testimonials.json", { items: homeTestimonials });

writeJson("locations.json", { defaultId: defaultLocationId, items: locations });

writeJson("search-suggestions.json", { items: suggestions });

writeJson("site.json", {
  brand: brandName,
  tagline: brandTagline,
  legal: footerLegal,
  columns: footerColumns,
});

console.log(
  `GET API generated: ${apiProducts.length} products, ${apiCategories.length} categories, ${homeHeroSlides.length} hero slides, home section files`,
);
