import type { ProductCategory } from "@/types";

export interface CategoryItem {
  id: ProductCategory;
  name: string;
  count: number;
  image: string;
}

export const categories: CategoryItem[] = [
  {
    id: "electronics",
    name: "Electronics",
    count: 128,
    image: "/compressed-images/compressed/electronics-2.webp",
  },
  {
    id: "fashion",
    name: "Fashion",
    count: 342,
    image: "/compressed-images/compressed/fashion-2.webp",
  },
  {
    id: "home",
    name: "Home and kitchen",
    count: 96,
    image: "/compressed-images/compressed/home-2.webp",
  },
  {
    id: "beauty",
    name: "Beauty",
    count: 54,
    image: "/compressed-images/compressed/beauty-2.webp",
  },
  {
    id: "grocery",
    name: "Grocery",
    count: 120,
    image: "/compressed-images/compressed/grocery.webp",
  },
];
