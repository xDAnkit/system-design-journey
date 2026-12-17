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
    image: "/category/electronics.png",
  },
  {
    id: "fashion",
    name: "Fashion",
    count: 342,
    image: "/category/fashion.png",
  },
  {
    id: "home",
    name: "Home and kitchen",
    count: 96,
    image: "/category/home.png",
  },
  { id: "beauty", name: "Beauty", count: 54, image: "/category/beauty.png" },
  {
    id: "grocery",
    name: "Grocery",
    count: 120,
    image: "/category/grocery.png",
  },
];
