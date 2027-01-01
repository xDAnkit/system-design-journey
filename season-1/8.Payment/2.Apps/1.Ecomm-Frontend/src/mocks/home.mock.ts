import type { HeroSlide, ProductCategory } from "@/types";

export interface HomeTrustItemCopy {
  id: string;
  title: string;
  detail: string;
}

export interface HomeCategoryCopy {
  id: ProductCategory;
  caption: string;
}

export interface HomeTrendingCopy {
  id: ProductCategory;
  label: string;
  caption: string;
}

export interface HomeTestimonialCopy {
  id: string;
  quote: string;
  name: string;
  role: string;
  location: string;
  rating: number;
  purchase: string;
}

export const homeHeroSlides: HeroSlide[] = [
  {
    id: "audio",
    eyebrow: "Delivery in 10 minutes",
    title: "Stock up on daily essentials",
    body: "Electronics, fashion, home, beauty and grocery delivered to your door in 10 minutes.",
    primaryLabel: "Shop now",
    primaryHref: "/catalog",
    secondaryLabel: "Explore categories",
    secondaryHref: "/catalog?category=electronics",
    badge: "10 min delivery",
    art: "electronics",
    artLabel: "Audio and wearables",
  },
  {
    id: "fashion",
    eyebrow: "Fast fashion drop",
    title: "Fresh style in 10 minutes",
    body: "Tees, sneakers, bags and layers picked for work, weekends and travel.",
    primaryLabel: "Shop fashion",
    primaryHref: "/catalog?category=fashion",
    secondaryLabel: "See sneakers",
    secondaryHref: "/catalog?q=sneakers",
    badge: "10 min delivery",
    art: "fashion",
    artLabel: "Style and accessories",
  },
  {
    id: "home",
    eyebrow: "Home essentials, fast",
    title: "Your home picks in 10 minutes",
    body: "Lamps, cushions, cookware and decor brought to your door without the wait.",
    primaryLabel: "Shop home",
    primaryHref: "/catalog?category=home",
    secondaryLabel: "Browse lamps",
    secondaryHref: "/catalog?q=lamp",
    badge: "10 min delivery",
    art: "home",
    artLabel: "Home and kitchen",
  },
  {
    id: "beauty",
    eyebrow: "Glow on demand",
    title: "Skincare and scent, in 10 minutes",
    body: "Serums, sunscreens, lip colours and perfumes from the brands shoppers trust.",
    primaryLabel: "Shop beauty",
    primaryHref: "/catalog?category=beauty",
    secondaryLabel: "Shop serums",
    secondaryHref: "/catalog?q=serum",
    badge: "10 min delivery",
    art: "beauty",
    artLabel: "Beauty and self care",
  },
];

export const homePopularSearches = [
  "Headphones",
  "Smartwatch",
  "Sneakers",
  "Lamp",
  "Serum",
  "Perfume",
  "Backpack",
  "Candle",
  "Milk",
];

export const homeTrustItems: HomeTrustItemCopy[] = [
  {
    id: "delivery",
    title: "10 minute delivery",
    detail: "From a Jaldi-The Late store near you",
  },
  {
    id: "returns",
    title: "Easy 7 day returns",
    detail: "No questions asked on unused items",
  },
  {
    id: "secure",
    title: "Secure payments",
    detail: "UPI, cards and net banking",
  },
  { id: "support", title: "24x7 support", detail: "Help whenever you need it" },
];

export const homeCategoryCopy: HomeCategoryCopy[] = [
  { id: "electronics", caption: "Audio, wearables and desk tech" },
  { id: "fashion", caption: "Clothing, shoes and bags" },
  { id: "home", caption: "Decor, kitchen and everyday essentials" },
  { id: "beauty", caption: "Skincare, makeup and fragrance" },
  { id: "grocery", caption: "Daily staples, snacks and fresh picks" },
];

export const homeTrendingCopy: HomeTrendingCopy[] = [
  {
    id: "electronics",
    label: "Electronics",
    caption: "Most viewed audio, wearables and smart devices this week.",
  },
  {
    id: "fashion",
    label: "Fashion",
    caption: "Shoppers are adding these styles, shoes and bags the most.",
  },
  {
    id: "home",
    label: "Home and kitchen",
    caption: "Loved lamps, cookware and decor picks for warm rooms.",
  },
  {
    id: "beauty",
    label: "Beauty",
    caption: "Top rated skincare, makeup and fragrance favourites.",
  },
  {
    id: "grocery",
    label: "Grocery",
    caption: "Milk, bread, produce and pantry staples ordered every day.",
  },
];

export const homeTestimonials: HomeTestimonialCopy[] = [
  {
    id: "ananya-sharma",
    quote:
      "The order arrived a day early and the packaging was spotless. Tracking updates were clear from dispatch to delivery.",
    name: "Ananya Sharma",
    role: "Product designer",
    location: "Bengaluru",
    rating: 5,
    purchase: "Wireless headphones",
  },
  {
    id: "rohan-mehta",
    quote:
      "Checkout took less than a minute with UPI. The smartwatch matched the listing photos and worked right out of the box.",
    name: "Rohan Mehta",
    role: "Software engineer",
    location: "Pune",
    rating: 5,
    purchase: "Smartwatch",
  },
  {
    id: "priya-nair",
    quote:
      "I sized up based on the guide and the fit was perfect. Easy returns gave me confidence to order online.",
    name: "Priya Nair",
    role: "Marketing lead",
    location: "Kochi",
    rating: 5,
    purchase: "Running sneakers",
  },
  {
    id: "arjun-kapoor",
    quote:
      "Support helped me compare two desk lamps before I ordered. The final pick looks great and shipped safely.",
    name: "Arjun Kapoor",
    role: "Founder",
    location: "Gurugram",
    rating: 4,
    purchase: "Home office lamp",
  },
  {
    id: "sneha-iyer",
    quote:
      "Prices were fair, the skincare set was sealed properly and delivery updates arrived on time. A smooth first order.",
    name: "Sneha Iyer",
    role: "Architect",
    location: "Chennai",
    rating: 5,
    purchase: "Skincare set",
  },
  {
    id: "vikram-singh",
    quote:
      "The backpack feels sturdy and the compartments are well planned. It reached Jaipur in two days without any damage.",
    name: "Vikram Singh",
    role: "Consultant",
    location: "Jaipur",
    rating: 5,
    purchase: "Travel backpack",
  },
  {
    id: "meera-joshi",
    quote:
      "Cookware was packed with care and the invoice was easy to find in my account. Will order for my kitchen again.",
    name: "Meera Joshi",
    role: "Teacher",
    location: "Indore",
    rating: 4,
    purchase: "Kitchen cookware",
  },
  {
    id: "kabir-shah",
    quote:
      "A clean shopping experience from search to delivery. Product details were accurate and the price was easy to trust.",
    name: "Kabir Shah",
    role: "Photographer",
    location: "Ahmedabad",
    rating: 5,
    purchase: "Desk accessories",
  },
];
