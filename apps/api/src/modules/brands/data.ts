import type { Brand, BrandProfile } from "./types.js";

export const brands: Brand[] = [
  {
    id: "brand_apple",
    name: "Apple",
    category: "Consumer electronics",
  },
  {
    id: "brand_nike",
    name: "Nike",
    category: "Athletic apparel",
  },
];

export const brandProfiles: BrandProfile[] = [
  {
    id: "profile_apple_uk",
    brandId: "brand_apple",
    label: "Apple UK",
    market: "GB",
  },
  {
    id: "profile_nike_us",
    brandId: "brand_nike",
    label: "Nike US",
    market: "US",
  },
  {
    id: "profile_nike_de",
    brandId: "brand_nike",
    label: "Nike Deutschland",
    market: "DE",
  },
];
