import { publicProcedure, router } from "../../trpc/init.js";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { scoringRunsService } from "./service.js";

export const scoringRunsRouter = router({
  listByBrandProfileId: publicProcedure
    .input(
      z.object({
        brandProfileId: z.string(),
      }),
    )
    .query(({ input }) => {
      const result = scoringRunsService.listByBrandProfileId(
        input.brandProfileId,
      );

      if (!result.success) {
        throw new TRPCError({
          code:
            result.error === "PROFILE_NOT_FOUND"
              ? "NOT_FOUND"
              : "INTERNAL_SERVER_ERROR",
          message: result.error,
        });
      }

      return result.data;
    }),
});
