import { publicProcedure, router } from "../../trpc/init.js";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { llmResponsesService } from "./service.js";

export const llmResponsesRouter = router({
  listByRunId: publicProcedure
    .input(
      z.object({
        scoringRunId: z.string(),
      }),
    )
    .query(({ input }) => {
      const result = llmResponsesService.listByRunId(input.scoringRunId);
      if (!result.success) {
        throw new TRPCError({
          code:
            result.error === "RUN_NOT_FOUND"
              ? "NOT_FOUND"
              : "INTERNAL_SERVER_ERROR",
          message: result.error,
        });
      }
      return result.data;
    }),
  getById: publicProcedure
    .input(
      z.object({
        id: z.string(),
      }),
    )
    .query(({ input }) => {
      const result = llmResponsesService.getById(input.id);
      if (!result.success) {
        throw new TRPCError({
          code:
            result.error === "RESPONSE_NOT_FOUND"
              ? "NOT_FOUND"
              : "INTERNAL_SERVER_ERROR",
          message: result.error,
        });
      }
      return result.data;
    }),
});
