import cors from "cors";
import express from "express";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { healthRouter } from "./routes/health.js";
import { appRouter } from "./trpc/root.js";
import { createTrpcContext } from "./trpc/context.js";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use("/health", healthRouter);
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext: createTrpcContext,
    }),
  );

  return app;
}
