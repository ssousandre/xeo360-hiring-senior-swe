import { z } from "zod";

export const BrandSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
});

export const BrandProfileSchema = z.object({
  id: z.string(),
  brandId: z.string(),
  label: z.string(),
  market: z.string(),
});

export type Brand = z.infer<typeof BrandSchema>;
export type BrandProfile = z.infer<typeof BrandProfileSchema>;
