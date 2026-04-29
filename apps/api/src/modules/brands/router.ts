import { z } from "zod";
import { router, publicProcedure } from "../../trpc/init.js";
import { brandProfiles, brands } from "./data.js";

export const brandsRouter = router({
  list: publicProcedure.query(() => {
    return brands.map((brand) => ({
      id: brand.id,
      name: brand.name,
      category: brand.category,
    }));
  }),

  getById: publicProcedure
    .input(
      z.object({
        id: z.string(),
      }),
    )
    .query(({ input }) => {
      const brand = brands.find((entry) => entry.id === input.id);
      if (!brand) {
        throw new Error("Brand not found");
      }

      return brand;
    }),

  getProfiles: publicProcedure
    .input(
      z.object({
        brandId: z.string(),
      }),
    )
    .query(({ input }) => {
      return brandProfiles
        .filter((profile) => profile.brandId === input.brandId)
        .map((profile) => ({
          id: profile.id,
          label: profile.label,
          market: profile.market,
        }));
    }),

  create: publicProcedure
    .input(
      z.object({
        name: z.string().min(1),
        category: z.string().min(1),
      }),
    )
    .mutation(({ input }) => {
      const nextBrand = {
        id: `brand_${input.name.toLowerCase().replace(/\s+/g, "_")}`,
        name: input.name,
        category: input.category,
      };

      brands.push(nextBrand);

      return nextBrand;
    }),
});
