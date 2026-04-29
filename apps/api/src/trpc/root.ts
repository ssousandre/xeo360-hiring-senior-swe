import { router } from "./init.js";
import { brandsRouter } from "../modules/brands/router.js";
import { llmResponsesRouter } from "../modules/llmResponses/router.js";
import { scoringRunsRouter } from "../modules/scoringRuns/router.js";

export const appRouter = router({
  brands: brandsRouter,
  llmResponses: llmResponsesRouter,
  scoringRuns: scoringRunsRouter,
});

export type AppRouter = typeof appRouter;
